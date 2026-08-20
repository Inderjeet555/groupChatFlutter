import { IeltsTest, Question } from "./types";

/** IELTS Academic Listening/Reading raw score (out of 40) to band conversion (approximate official tables). */
const LISTENING_BANDS: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6],
  [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5],
];
const READING_BANDS: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6],
  [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5],
];

export function rawToBand(correct: number, total: number, module: "listening" | "reading"): number {
  // Scale to /40 if the uploaded test doesn't have exactly 40 questions.
  const scaled = total > 0 ? Math.round((correct / total) * 40) : 0;
  const table = module === "listening" ? LISTENING_BANDS : READING_BANDS;
  for (const [min, band] of table) {
    if (scaled >= min) return band;
  }
  return 2;
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[.,;:!?'"()]/g, "")
    .replace(/\s+/g, " ");
}

/** Lenient answer matching: case-insensitive, ignores punctuation, accepts letter-only for MCQ. */
export function isCorrect(question: Question, given: string | undefined): boolean | undefined {
  if (!question.answer) return undefined;
  if (!given || !given.trim()) return false;
  const expected = normalize(question.answer);
  const got = normalize(given);
  if (expected === got) return true;
  // Accept any of several acceptable answers separated by "/" or "|"
  const variants = expected.split(/\s*[/|]\s*/);
  if (variants.some((v) => v === got)) return true;
  // MCQ: "b" should match "B. some option text" and vice versa
  if (question.type === "multiple_choice" || question.type === "matching") {
    const letter = (s: string) => (s.match(/^([a-z])(?:\b|$)/) || [])[1];
    const el = letter(expected);
    const gl = letter(got);
    if (el && gl && el === gl) return true;
  }
  return false;
}

export function allQuestions(test: IeltsTest): Question[] {
  return test.sections.flatMap((s) => s.groups.flatMap((g) => g.questions));
}

export function scoreTest(
  test: IeltsTest,
  answers: Record<number, string>
): { correct: number; total: number; band?: number } {
  const qs = allQuestions(test).filter((q) => q.type !== "essay");
  const gradable = qs.filter((q) => q.answer);
  const correct = gradable.filter((q) => isCorrect(q, answers[q.number])).length;
  const total = qs.length;
  const band =
    test.module === "writing" || gradable.length === 0
      ? undefined
      : rawToBand(correct, gradable.length, test.module);
  return { correct, total, band };
}
