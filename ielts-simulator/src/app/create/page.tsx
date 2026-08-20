"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveTest, uid } from "@/lib/storage";
import { allQuestions } from "@/lib/scoring";
import { IeltsTest, MODULE_DEFAULTS, Module } from "@/lib/types";

type Extracted = Omit<IeltsTest, "id" | "createdAt" | "durationMinutes"> & {
  durationMinutes?: number;
};

export default function CreatePage() {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [moduleHint, setModuleHint] = useState<"auto" | Module>("auto");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<IeltsTest | null>(null);

  const onFiles = (list: FileList | null) => {
    if (!list) return;
    setFiles((prev) => [...prev, ...Array.from(list)]);
  };

  const extract = async () => {
    setBusy(true);
    setError(null);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append("images", f));
      fd.append("module", moduleHint);
      const res = await fetch("/api/extract", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Extraction failed (${res.status})`);
      const extracted = data as Extracted;
      const mod: Module = ["listening", "reading", "writing"].includes(extracted.module)
        ? extracted.module
        : "reading";
      const test: IeltsTest = {
        id: uid(),
        title: extracted.title || "Untitled IELTS test",
        module: mod,
        durationMinutes: MODULE_DEFAULTS[mod].duration,
        sections: extracted.sections || [],
        createdAt: Date.now(),
      };
      setPreview(test);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Extraction failed.");
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    if (!preview) return;
    saveTest(preview);
    router.push("/");
  };

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-[#00205b] text-white">
        <div className="mx-auto max-w-4xl px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">Create test from images</h1>
          <Link href="/" className="text-sm text-slate-300 hover:text-white">
            ← Back to tests
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-8 space-y-6">
        {!preview && (
          <div className="rounded-lg bg-white shadow p-6 space-y-5">
            <div>
              <label className="block font-medium text-slate-800 mb-2">
                1. Upload photos or scans of the IELTS paper
              </label>
              <label
                className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-lg p-8 cursor-pointer hover:border-[#00205b] hover:bg-slate-50 text-slate-500"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  onFiles(e.dataTransfer.files);
                }}
              >
                <span className="text-3xl">📄</span>
                <span className="text-sm">
                  Click to choose images, or drag &amp; drop (JPG/PNG, in page order)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => onFiles(e.target.files)}
                />
              </label>
              {files.length > 0 && (
                <ul className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {files.map((f, i) => (
                    <li key={i} className="relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={URL.createObjectURL(f)}
                        alt={f.name}
                        className="h-32 w-full object-cover rounded border border-slate-200"
                      />
                      <span className="block text-xs text-slate-500 truncate mt-1">
                        {i + 1}. {f.name}
                      </span>
                      <button
                        onClick={() => setFiles(files.filter((_, j) => j !== i))}
                        className="absolute top-1 right-1 bg-black/60 text-white rounded px-1.5 text-xs opacity-0 group-hover:opacity-100"
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <label className="block font-medium text-slate-800 mb-2">2. Module</label>
              <div className="flex gap-2">
                {(["auto", "listening", "reading", "writing"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setModuleHint(m)}
                    className={`rounded px-4 py-1.5 text-sm border ${
                      moduleHint === m
                        ? "bg-[#00205b] text-white border-[#00205b]"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {m === "auto" ? "Auto-detect" : MODULE_DEFAULTS[m].label}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="rounded border border-red-300 bg-red-50 text-red-700 px-4 py-3 text-sm">
                {error}
              </div>
            )}

            <button
              onClick={extract}
              disabled={files.length === 0 || busy}
              className="rounded bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-6 py-2.5 font-semibold"
            >
              {busy ? "Extracting questions… (this can take up to a minute)" : "Extract questions"}
            </button>
          </div>
        )}

        {preview && (
          <div className="rounded-lg bg-white shadow p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <label className="block text-sm text-slate-500 mb-1">Test title</label>
                <input
                  value={preview.title}
                  onChange={(e) => setPreview({ ...preview, title: e.target.value })}
                  className="w-full rounded border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-500 mb-1">Duration (min)</label>
                <input
                  type="number"
                  min={1}
                  value={preview.durationMinutes}
                  onChange={(e) =>
                    setPreview({ ...preview, durationMinutes: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="w-24 rounded border border-slate-300 px-3 py-2"
                />
              </div>
            </div>

            <div className="text-sm text-slate-600">
              Detected <b>{MODULE_DEFAULTS[preview.module].label}</b> module ·{" "}
              <b>{allQuestions(preview).length}</b> questions in{" "}
              <b>{preview.sections.length}</b> section{preview.sections.length === 1 ? "" : "s"}.
              Review below, then save.
            </div>

            <div className="max-h-96 overflow-y-auto rounded border border-slate-200 divide-y divide-slate-100">
              {preview.sections.map((s, si) => (
                <div key={si} className="p-4">
                  <div className="font-semibold text-slate-800">{s.title}</div>
                  {s.passage && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-3 whitespace-pre-line">
                      {s.passage}
                    </p>
                  )}
                  {s.groups.map((g, gi) => (
                    <div key={gi} className="mt-3">
                      <div className="text-sm font-medium text-slate-700">
                        {g.heading || `Group ${gi + 1}`}{" "}
                        <span className="text-xs text-slate-400">({g.type})</span>
                      </div>
                      {g.instructions && (
                        <div className="text-xs text-slate-500 italic">{g.instructions}</div>
                      )}
                      <ul className="mt-1 space-y-1">
                        {g.questions.map((q) => (
                          <li key={q.number} className="text-sm text-slate-700">
                            <b>{q.number}.</b> {q.text}
                            {q.answer && (
                              <span className="text-green-700 text-xs ml-2">key: {q.answer}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={save}
                className="rounded bg-[#00205b] hover:bg-[#003080] text-white px-6 py-2.5 font-semibold"
              >
                Save test
              </button>
              <button
                onClick={() => setPreview(null)}
                className="rounded border border-slate-300 px-4 py-2.5 text-slate-600 hover:bg-slate-50"
              >
                Back to upload
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
