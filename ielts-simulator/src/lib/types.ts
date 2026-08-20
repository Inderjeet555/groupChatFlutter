export type Module = "listening" | "reading" | "writing";

export type QuestionType =
  | "multiple_choice"
  | "multiple_select"
  | "true_false_not_given"
  | "yes_no_not_given"
  | "fill_blank"
  | "short_answer"
  | "matching"
  | "essay";

export interface Question {
  number: number;
  type: QuestionType;
  text: string;
  /** Options for multiple choice / matching (e.g. ["A. ...", "B. ..."]) */
  options?: string[];
  /** Correct answer(s) if visible on the uploaded material */
  answer?: string;
  /** Max words allowed, e.g. "NO MORE THAN TWO WORDS" => 2 */
  wordLimit?: number;
}

export interface QuestionGroup {
  /** e.g. "Questions 1–7" */
  heading?: string;
  /** e.g. "Do the following statements agree with the information given in the passage?" */
  instructions?: string;
  type: QuestionType;
  /** Shared option list for matching groups (list of headings, names, etc.) */
  sharedOptions?: string[];
  questions: Question[];
}

export interface Section {
  /** e.g. "Reading Passage 1" or "Part 1" or "Writing Task 1" */
  title: string;
  /** Reading passage text / listening transcript context / writing task prompt */
  passage?: string;
  groups: QuestionGroup[];
}

export interface IeltsTest {
  id: string;
  title: string;
  module: Module;
  /** Duration in minutes (Listening 30+10, Reading 60, Writing 60) */
  durationMinutes: number;
  sections: Section[];
  createdAt: number;
}

export interface Attempt {
  id: string;
  testId: string;
  testTitle: string;
  module: Module;
  answers: Record<number, string>;
  flagged: number[];
  startedAt: number;
  submittedAt: number;
  timeTakenSeconds: number;
  autoSubmitted: boolean;
  score?: { correct: number; total: number; band?: number };
}

export const MODULE_DEFAULTS: Record<Module, { duration: number; label: string }> = {
  listening: { duration: 30, label: "Listening" },
  reading: { duration: 60, label: "Reading" },
  writing: { duration: 60, label: "Writing" },
};
