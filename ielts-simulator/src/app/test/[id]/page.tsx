"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import QuestionGroupView from "@/components/QuestionGroupView";
import { SAMPLE_TEST } from "@/lib/sampleTest";
import { scoreTest } from "@/lib/scoring";
import { getTest, saveAttempt, uid } from "@/lib/storage";
import { IeltsTest, MODULE_DEFAULTS } from "@/lib/types";

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function TestPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [test, setTest] = useState<IeltsTest | null | undefined>(undefined);
  const [phase, setPhase] = useState<"instructions" | "running">("instructions");
  const [sectionIdx, setSectionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [activeQuestion, setActiveQuestion] = useState<number | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const startedAtRef = useRef(0);
  const questionRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const submittedRef = useRef(false);

  useEffect(() => {
    const t = id === SAMPLE_TEST.id ? SAMPLE_TEST : getTest(id);
    setTest(t ?? null);
    if (t) setSecondsLeft(t.durationMinutes * 60);
  }, [id]);

  const submit = useCallback(
    (auto: boolean) => {
      if (!test || submittedRef.current) return;
      submittedRef.current = true;
      const attemptId = uid();
      saveAttempt({
        id: attemptId,
        testId: test.id,
        testTitle: test.title,
        module: test.module,
        answers,
        flagged: Array.from(flagged),
        startedAt: startedAtRef.current,
        submittedAt: Date.now(),
        timeTakenSeconds: Math.round((Date.now() - startedAtRef.current) / 1000),
        autoSubmitted: auto,
        score: scoreTest(test, answers),
      });
      router.push(`/results/${attemptId}`);
    },
    [test, answers, flagged, router]
  );

  useEffect(() => {
    if (phase !== "running") return;
    const interval = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(interval);
          submit(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, submit]);

  if (test === undefined) return null;
  if (test === null) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-700">Test not found.</p>
          <button onClick={() => router.push("/")} className="mt-3 text-[#00205b] underline">
            Back to tests
          </button>
        </div>
      </main>
    );
  }

  const section = test.sections[sectionIdx];
  const sectionQuestions = section?.groups.flatMap((g) => g.questions) ?? [];
  const allQs = test.sections.flatMap((s) => s.groups.flatMap((g) => g.questions));
  const answeredCount = allQs.filter((q) => (answers[q.number] ?? "").trim() !== "").length;

  if (phase === "instructions") {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center px-6">
        <div className="max-w-xl w-full rounded-lg bg-white shadow p-8">
          <div className="text-xs font-semibold tracking-widest text-red-600 uppercase">
            IELTS {MODULE_DEFAULTS[test.module].label}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">{test.title}</h1>
          <div className="mt-5 rounded border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 space-y-2">
            <p><b>Time:</b> {test.durationMinutes} minutes</p>
            <p><b>Questions:</b> {allQs.length}, in {test.sections.length} section{test.sections.length === 1 ? "" : "s"}</p>
            <p className="pt-1"><b>Instructions to candidates:</b></p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Answer <b>all</b> the questions.</li>
              <li>You can change your answers at any time during the test.</li>
              <li>The timer starts when you click Start and cannot be paused.</li>
              <li>Your test will be submitted automatically when time runs out.</li>
              <li>Use the flag button to mark questions you want to review.</li>
            </ul>
          </div>
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => {
                startedAtRef.current = Date.now();
                setPhase("running");
              }}
              className="rounded bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 font-semibold"
            >
              Start test
            </button>
            <button
              onClick={() => router.push("/")}
              className="rounded border border-slate-300 px-4 py-2.5 text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </main>
    );
  }

  const low = secondsLeft <= 300;
  const critical = secondsLeft <= 60;

  const jumpTo = (num: number) => {
    const q = allQs.find((x) => x.number === num);
    if (!q) return;
    const si = test.sections.findIndex((s) =>
      s.groups.some((g) => g.questions.some((x) => x.number === num))
    );
    if (si !== sectionIdx) setSectionIdx(si);
    setActiveQuestion(num);
    setTimeout(() => {
      questionRefs.current[num]?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  };

  return (
    <main className="h-screen flex flex-col bg-slate-100 select-none">
      {/* Top bar */}
      <header className="bg-[#00205b] text-white shrink-0">
        <div className="px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-bold">IELTS</span>
            <span className="text-sm text-slate-300 hidden sm:inline">
              {MODULE_DEFAULTS[test.module].label} · {test.title}
            </span>
          </div>
          <div
            className={`flex items-center gap-2 rounded px-3 py-1 font-mono text-lg font-bold ${
              critical ? "bg-red-600 animate-pulse" : low ? "bg-amber-500 text-black" : "bg-white/10"
            }`}
            title="Time remaining"
          >
            ⏱ {formatTime(secondsLeft)}
            <span className="text-xs font-sans font-normal hidden sm:inline">
              minutes left
            </span>
          </div>
          <button
            onClick={() => setConfirmSubmit(true)}
            className="rounded bg-red-600 hover:bg-red-700 px-4 py-1.5 text-sm font-semibold"
          >
            Finish test
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 min-h-0 flex">
        {section?.passage ? (
          <>
            <div className="w-1/2 min-w-0 overflow-y-auto bg-white border-r border-slate-300 p-6 select-text">
              <h2 className="font-bold text-slate-900 mb-3">{section.title}</h2>
              <div className="text-[15px] leading-7 text-slate-800 whitespace-pre-line">
                {section.passage}
              </div>
            </div>
            <div className="w-1/2 min-w-0 overflow-y-auto p-6 space-y-8 select-text">
              {section.groups.map((g, gi) => (
                <QuestionGroupView
                  key={gi}
                  group={g}
                  answers={answers}
                  onAnswer={(num, v) => setAnswers((a) => ({ ...a, [num]: v }))}
                  activeQuestion={activeQuestion}
                  registerRef={(num, el) => (questionRefs.current[num] = el)}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 select-text">
            <div className="max-w-3xl mx-auto space-y-8">
              <h2 className="font-bold text-slate-900">{section?.title}</h2>
              {section?.groups.map((g, gi) => (
                <QuestionGroupView
                  key={gi}
                  group={g}
                  answers={answers}
                  onAnswer={(num, v) => setAnswers((a) => ({ ...a, [num]: v }))}
                  activeQuestion={activeQuestion}
                  registerRef={(num, el) => (questionRefs.current[num] = el)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom navigation */}
      <footer className="bg-white border-t border-slate-300 shrink-0">
        <div className="px-4 py-2 flex items-center gap-3">
          <div className="flex items-center gap-1 overflow-x-auto flex-1 py-1">
            {test.sections.map((s, si) => (
              <div key={si} className="flex items-center gap-1 mr-3">
                <button
                  onClick={() => setSectionIdx(si)}
                  className={`text-xs font-semibold whitespace-nowrap rounded px-2 py-1 ${
                    si === sectionIdx ? "bg-[#00205b] text-white" : "text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  {s.title}
                </button>
                {si === sectionIdx &&
                  sectionQuestions.map((q) => {
                    const answered = (answers[q.number] ?? "").trim() !== "";
                    const isFlagged = flagged.has(q.number);
                    return (
                      <button
                        key={q.number}
                        onClick={() => jumpTo(q.number)}
                        className={`relative w-8 h-8 shrink-0 rounded text-xs font-semibold border ${
                          activeQuestion === q.number
                            ? "ring-2 ring-blue-400"
                            : ""
                        } ${
                          answered
                            ? "bg-[#00205b] text-white border-[#00205b]"
                            : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        {q.number}
                        {isFlagged && (
                          <span className="absolute -top-1 -right-1 text-[10px]">🚩</span>
                        )}
                      </button>
                    );
                  })}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {activeQuestion !== null && (
              <button
                onClick={() =>
                  setFlagged((f) => {
                    const next = new Set(f);
                    if (next.has(activeQuestion)) next.delete(activeQuestion);
                    else next.add(activeQuestion);
                    return next;
                  })
                }
                className={`rounded border px-3 py-1.5 text-sm ${
                  flagged.has(activeQuestion)
                    ? "bg-amber-100 border-amber-400 text-amber-800"
                    : "border-slate-300 text-slate-600 hover:bg-slate-50"
                }`}
              >
                🚩 {flagged.has(activeQuestion) ? "Unflag" : "Flag"} Q{activeQuestion}
              </button>
            )}
            <span className="text-xs text-slate-500 whitespace-nowrap">
              {answeredCount}/{allQs.length} answered
            </span>
          </div>
        </div>
      </footer>

      {/* Submit confirmation */}
      {confirmSubmit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full mx-4">
            <h3 className="font-bold text-slate-900">Finish test?</h3>
            <p className="text-sm text-slate-600 mt-2">
              You have answered {answeredCount} of {allQs.length} questions
              {flagged.size > 0 ? ` and flagged ${flagged.size} for review` : ""}. You cannot
              return to the test after submitting.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => submit(false)}
                className="rounded bg-red-600 hover:bg-red-700 text-white px-5 py-2 font-semibold text-sm"
              >
                Submit answers
              </button>
              <button
                onClick={() => setConfirmSubmit(false)}
                className="rounded border border-slate-300 px-4 py-2 text-slate-600 text-sm hover:bg-slate-50"
              >
                Keep working
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
