"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SAMPLE_TEST } from "@/lib/sampleTest";
import { deleteTest, getAttempts, getTests } from "@/lib/storage";
import { allQuestions } from "@/lib/scoring";
import { Attempt, IeltsTest, MODULE_DEFAULTS } from "@/lib/types";

export default function Home() {
  const [tests, setTests] = useState<IeltsTest[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);

  const refresh = () => {
    setTests(getTests());
    setAttempts(getAttempts());
  };
  useEffect(refresh, []);

  const allTests = [...tests, SAMPLE_TEST];

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-[#00205b] text-white">
        <div className="mx-auto max-w-5xl px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">IELTS Mock Test Simulator</h1>
            <p className="text-sm text-slate-300 mt-1">
              Upload photos of IELTS papers, then sit them under real exam conditions.
            </p>
          </div>
          <Link
            href="/create"
            className="rounded bg-red-600 hover:bg-red-700 px-4 py-2 font-semibold"
          >
            + New test from images
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-8 space-y-10">
        <section>
          <h2 className="text-lg font-semibold text-slate-800 mb-3">Your tests</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {allTests.map((t) => {
              const qCount = allQuestions(t).length;
              const isSample = t.id === SAMPLE_TEST.id;
              return (
                <div key={t.id} className="rounded-lg bg-white shadow p-5 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-slate-900">{t.title}</div>
                      <div className="text-sm text-slate-500 mt-1">
                        {MODULE_DEFAULTS[t.module].label} · {qCount} question{qCount === 1 ? "" : "s"} ·{" "}
                        {t.durationMinutes} min
                      </div>
                    </div>
                    {isSample && (
                      <span className="text-xs bg-slate-200 text-slate-600 rounded px-2 py-0.5">
                        sample
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2 mt-auto">
                    <Link
                      href={`/test/${t.id}`}
                      className="rounded bg-[#00205b] text-white px-4 py-1.5 text-sm font-medium hover:bg-[#003080]"
                    >
                      Start test
                    </Link>
                    {!isSample && (
                      <button
                        onClick={() => {
                          if (confirm("Delete this test?")) {
                            deleteTest(t.id);
                            refresh();
                          }
                        }}
                        className="rounded border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-800 mb-3">Past attempts</h2>
          {attempts.length === 0 ? (
            <p className="text-sm text-slate-500">No attempts yet. Start a test above.</p>
          ) : (
            <div className="rounded-lg bg-white shadow divide-y divide-slate-100">
              {attempts.map((a) => (
                <Link
                  key={a.id}
                  href={`/results/${a.id}`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-slate-50"
                >
                  <div>
                    <div className="font-medium text-slate-900">{a.testTitle}</div>
                    <div className="text-xs text-slate-500">
                      {new Date(a.submittedAt).toLocaleString()} ·{" "}
                      {Math.floor(a.timeTakenSeconds / 60)}m {a.timeTakenSeconds % 60}s
                      {a.autoSubmitted ? " · auto-submitted (time up)" : ""}
                    </div>
                  </div>
                  <div className="text-right">
                    {a.score && a.score.band !== undefined ? (
                      <div className="text-lg font-bold text-[#00205b]">Band {a.score.band}</div>
                    ) : null}
                    {a.score && a.module !== "writing" ? (
                      <div className="text-xs text-slate-500">
                        {a.score.correct}/{a.score.total} correct
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500">view answers</div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
