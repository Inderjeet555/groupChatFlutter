"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SAMPLE_TEST } from "@/lib/sampleTest";
import { isCorrect } from "@/lib/scoring";
import { getAttempt, getTest } from "@/lib/storage";
import { Attempt, IeltsTest, MODULE_DEFAULTS } from "@/lib/types";

export default function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const [attempt, setAttempt] = useState<Attempt | null | undefined>(undefined);
  const [test, setTest] = useState<IeltsTest | null>(null);

  useEffect(() => {
    const a = getAttempt(id) ?? null;
    setAttempt(a);
    if (a) {
      setTest(a.testId === SAMPLE_TEST.id ? SAMPLE_TEST : getTest(a.testId) ?? null);
    }
  }, [id]);

  if (attempt === undefined) return null;
  if (attempt === null) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-700">Attempt not found.</p>
          <Link href="/" className="mt-3 inline-block text-[#00205b] underline">
            Back to tests
          </Link>
        </div>
      </main>
    );
  }

  const score = attempt.score;

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-[#00205b] text-white">
        <div className="mx-auto max-w-4xl px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">Test result</h1>
          <Link href="/" className="text-sm text-slate-300 hover:text-white">
            ← Back to tests
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-8 space-y-6">
        <div className="rounded-lg bg-white shadow p-6">
          <div className="text-xs font-semibold tracking-widest text-red-600 uppercase">
            IELTS {MODULE_DEFAULTS[attempt.module].label}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">{attempt.testTitle}</h2>
          <div className="mt-4 flex flex-wrap gap-6">
            {score && score.band !== undefined && (
              <div>
                <div className="text-4xl font-extrabold text-[#00205b]">Band {score.band}</div>
                <div className="text-xs text-slate-500 mt-1">estimated band score</div>
              </div>
            )}
            {score && attempt.module !== "writing" && (
              <div>
                <div className="text-4xl font-extrabold text-slate-800">
                  {score.correct}<span className="text-xl text-slate-400">/{score.total}</span>
                </div>
                <div className="text-xs text-slate-500 mt-1">correct answers</div>
              </div>
            )}
            <div>
              <div className="text-4xl font-extrabold text-slate-800">
                {Math.floor(attempt.timeTakenSeconds / 60)}
                <span className="text-xl text-slate-400">m</span>{" "}
                {attempt.timeTakenSeconds % 60}
                <span className="text-xl text-slate-400">s</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">
                time taken{attempt.autoSubmitted ? " (auto-submitted)" : ""}
              </div>
            </div>
          </div>
          {attempt.module === "writing" && (
            <p className="mt-4 text-sm text-slate-600">
              Writing answers are shown below for self-review or to share with a tutor — band
              scoring for writing requires human/examiner assessment.
            </p>
          )}
        </div>

        {test ? (
          <div className="rounded-lg bg-white shadow divide-y divide-slate-100">
            {test.sections.map((s, si) => (
              <div key={si} className="p-6">
                <h3 className="font-bold text-slate-900 mb-3">{s.title}</h3>
                <div className="space-y-3">
                  {s.groups.flatMap((g) =>
                    g.questions.map((q) => {
                      const given = attempt.answers[q.number];
                      const verdict = q.type === "essay" ? undefined : isCorrect(q, given);
                      return (
                        <div key={q.number} className="rounded border border-slate-200 p-3">
                          <div className="text-sm text-slate-800">
                            <b>{q.number}.</b> {q.text}
                          </div>
                          {q.type === "essay" ? (
                            <div className="mt-2 rounded bg-slate-50 p-3 text-sm whitespace-pre-line">
                              {given?.trim() ? given : <i className="text-slate-400">No answer</i>}
                            </div>
                          ) : (
                            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                              <span
                                className={`rounded px-2 py-0.5 font-medium ${
                                  verdict === true
                                    ? "bg-green-100 text-green-800"
                                    : verdict === false
                                    ? "bg-red-100 text-red-800"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                Your answer: {given?.trim() ? given : "—"}
                              </span>
                              {q.answer ? (
                                <span className="text-slate-600">
                                  Correct answer: <b>{q.answer}</b>
                                </span>
                              ) : (
                                <span className="text-slate-400 italic">
                                  no answer key on uploaded paper
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            The original test was deleted, so per-question review is unavailable.
          </p>
        )}

        <div className="flex gap-3">
          {test && (
            <Link
              href={`/test/${test.id}`}
              className="rounded bg-[#00205b] hover:bg-[#003080] text-white px-5 py-2 text-sm font-semibold"
            >
              Retake test
            </Link>
          )}
          <Link
            href="/"
            className="rounded border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            All tests
          </Link>
        </div>
      </div>
    </main>
  );
}
