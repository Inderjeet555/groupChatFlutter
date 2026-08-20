import { Attempt, IeltsTest } from "./types";

const TESTS_KEY = "ielts_tests";
const ATTEMPTS_KEY = "ielts_attempts";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function getTests(): IeltsTest[] {
  return readJson<IeltsTest[]>(TESTS_KEY, []);
}

export function getTest(id: string): IeltsTest | undefined {
  return getTests().find((t) => t.id === id);
}

export function saveTest(test: IeltsTest) {
  const tests = getTests().filter((t) => t.id !== test.id);
  tests.unshift(test);
  window.localStorage.setItem(TESTS_KEY, JSON.stringify(tests));
}

export function deleteTest(id: string) {
  window.localStorage.setItem(
    TESTS_KEY,
    JSON.stringify(getTests().filter((t) => t.id !== id))
  );
}

export function getAttempts(): Attempt[] {
  return readJson<Attempt[]>(ATTEMPTS_KEY, []);
}

export function getAttempt(id: string): Attempt | undefined {
  return getAttempts().find((a) => a.id === id);
}

export function saveAttempt(attempt: Attempt) {
  const attempts = getAttempts().filter((a) => a.id !== attempt.id);
  attempts.unshift(attempt);
  window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts));
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
