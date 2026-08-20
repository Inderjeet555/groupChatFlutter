"use client";

import { Question, QuestionGroup } from "@/lib/types";

interface Props {
  group: QuestionGroup;
  answers: Record<number, string>;
  onAnswer: (num: number, value: string) => void;
  activeQuestion: number | null;
  registerRef: (num: number, el: HTMLDivElement | null) => void;
}

const TFNG = ["TRUE", "FALSE", "NOT GIVEN"];
const YNNG = ["YES", "NO", "NOT GIVEN"];

function countWords(s: string): number {
  return s.trim() ? s.trim().split(/\s+/).length : 0;
}

function QuestionView({
  q,
  group,
  answers,
  onAnswer,
  active,
  registerRef,
}: {
  q: Question;
  group: QuestionGroup;
  answers: Record<number, string>;
  onAnswer: (num: number, value: string) => void;
  active: boolean;
  registerRef: (num: number, el: HTMLDivElement | null) => void;
}) {
  const value = answers[q.number] ?? "";
  const type = q.type || group.type;

  let control: React.ReactNode;
  if (type === "multiple_choice" || type === "multiple_select") {
    const options = q.options?.length ? q.options : group.sharedOptions || [];
    control = (
      <div className="mt-2 space-y-1.5">
        {options.map((opt) => {
          const letter = opt.trim().charAt(0);
          const selected =
            type === "multiple_select"
              ? value.split(",").includes(letter)
              : value === letter;
          return (
            <label
              key={opt}
              className={`flex items-start gap-2 rounded px-2 py-1.5 cursor-pointer text-sm ${
                selected ? "bg-blue-50 border border-blue-300" : "hover:bg-slate-50 border border-transparent"
              }`}
            >
              <input
                type={type === "multiple_select" ? "checkbox" : "radio"}
                name={`q-${q.number}`}
                checked={selected}
                onChange={() => {
                  if (type === "multiple_select") {
                    const set = new Set(value ? value.split(",") : []);
                    if (set.has(letter)) set.delete(letter);
                    else set.add(letter);
                    onAnswer(q.number, Array.from(set).sort().join(","));
                  } else {
                    onAnswer(q.number, letter);
                  }
                }}
                className="mt-0.5"
              />
              <span>{opt}</span>
            </label>
          );
        })}
      </div>
    );
  } else if (type === "true_false_not_given" || type === "yes_no_not_given") {
    const opts = type === "true_false_not_given" ? TFNG : YNNG;
    control = (
      <div className="mt-2 flex flex-wrap gap-2">
        {opts.map((opt) => (
          <button
            key={opt}
            onClick={() => onAnswer(q.number, opt)}
            className={`rounded border px-3 py-1 text-sm ${
              value === opt
                ? "bg-[#00205b] text-white border-[#00205b]"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    );
  } else if (type === "matching") {
    const options = group.sharedOptions?.length ? group.sharedOptions : q.options || [];
    control = (
      <select
        value={value}
        onChange={(e) => onAnswer(q.number, e.target.value)}
        className="mt-2 rounded border border-slate-300 px-2 py-1.5 text-sm bg-white max-w-full"
      >
        <option value="">— select —</option>
        {options.map((opt) => (
          <option key={opt} value={opt.trim().charAt(0)}>
            {opt}
          </option>
        ))}
      </select>
    );
  } else if (type === "essay") {
    control = (
      <div className="mt-2">
        <textarea
          value={value}
          onChange={(e) => onAnswer(q.number, e.target.value)}
          rows={16}
          spellCheck={false}
          className="w-full rounded border border-slate-300 p-3 text-sm font-mono"
          placeholder="Type your answer here…"
        />
        <div className="text-xs text-slate-500 mt-1">Words: {countWords(value)}</div>
      </div>
    );
  } else {
    control = (
      <input
        value={value}
        onChange={(e) => onAnswer(q.number, e.target.value)}
        spellCheck={false}
        className="mt-2 w-64 max-w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
        placeholder={q.wordLimit ? `Max ${q.wordLimit} word${q.wordLimit === 1 ? "" : "s"}` : "Your answer"}
      />
    );
  }

  return (
    <div
      ref={(el) => registerRef(q.number, el)}
      className={`rounded-md p-3 ${active ? "ring-2 ring-blue-400 bg-blue-50/40" : ""}`}
    >
      <div className="text-sm text-slate-800">
        <span className="inline-flex items-center justify-center rounded bg-[#00205b] text-white text-xs font-bold w-6 h-6 mr-2 align-middle">
          {q.number}
        </span>
        <span className="whitespace-pre-line">{q.text}</span>
      </div>
      {control}
    </div>
  );
}

export default function QuestionGroupView({
  group,
  answers,
  onAnswer,
  activeQuestion,
  registerRef,
}: Props) {
  return (
    <div className="space-y-3">
      {(group.heading || group.instructions) && (
        <div>
          {group.heading && (
            <div className="font-semibold text-slate-900">{group.heading}</div>
          )}
          {group.instructions && (
            <div className="text-sm text-slate-600 italic mt-0.5 whitespace-pre-line">
              {group.instructions}
            </div>
          )}
        </div>
      )}
      {group.sharedOptions && group.sharedOptions.length > 0 && group.type !== "multiple_choice" && (
        <div className="rounded border border-slate-200 bg-slate-50 p-3 text-sm space-y-0.5">
          {group.sharedOptions.map((opt) => (
            <div key={opt}>{opt}</div>
          ))}
        </div>
      )}
      <div className="space-y-2">
        {group.questions.map((q) => (
          <QuestionView
            key={q.number}
            q={q}
            group={group}
            answers={answers}
            onAnswer={onAnswer}
            active={activeQuestion === q.number}
            registerRef={registerRef}
          />
        ))}
      </div>
    </div>
  );
}
