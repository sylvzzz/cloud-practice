import {pairedQuestions} from './scenarios';
import {decisions} from './decisions';
import { courseQuestions } from './course';
import type { Language } from "./language";
import architectures from "../data/architectures.json";
import comparisons from "../data/comparisons.json";
import concepts from "../data/concepts.json";
import domains from "../data/domains.json";
import flashcards from "../data/flashcards.json";
import billing from "../data/questions/billing.json";
import cloud from "../data/questions/cloud-concepts.json";
import security from "../data/questions/security.json";
import technology from "../data/questions/technology.json";
import services from "../data/services.json";
export { architectures, comparisons, concepts, domains, flashcards, services };
const examBank = [...cloud, ...security, ...technology, ...billing, ...courseQuestions,...pairedQuestions];
export const questions = [...examBank,...decisions];
export type Question = (typeof questions)[number];
const questionById = new Map(questions.map((q) => [q.id, q]));
export type Concept = (typeof concepts)[number];
export type Attempt = {
  id: string;
  correct: boolean;
  date: number;
  session: string;
  selected: string[];
  fresh: boolean;
};
export type Exam = {
  ids: string[];
  answers: Record<string, string[]>;
  flags: string[];
  index: number;
  start: number;
  unscored: string[];
};
export type Progress = {
  version: 1;
  attempts: Attempt[];
  bookmarks: string[];
  lessons: string[];
  exams: { date: number; score: number; duration: number }[];
  exam: Exam | null;
  flash: Record<string, number>;
  theme: string;
  language?: Language;
};
export const initial: Progress = {
  version: 1,
  attempts: [],
  bookmarks: [],
  lessons: [],
  exams: [],
  exam: null,
  flash: {},
  theme: "light",
  language: "en",
};
export function shuffle<T>(values: T[]): T[] {
  const a = [...values];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const correct = (q: Question, a: string[]) =>
  a.length === q.correctAnswers.length &&
  q.correctAnswers.every((x) => a.includes(x));
export function select(
  pool: Question[],
  size: number,
  history: Attempt[] = [],
  smart = false,
) {
  const ordered = shuffle(pool);
  if (smart) {
    const scores = new Map(ordered.map((q) => [q.id, priority(q, history)]));
    ordered.sort((a, b) => scores.get(b.id)! - scores.get(a.id)!);
  }
  const seen = new Set<string>();
  const seenConcepts = new Set<string>();
  const result: Question[] = [];
  for (const q of ordered) {
    if (!seen.has(q.scenarioGroupId) && !seenConcepts.has(q.conceptId)) {
      result.push(q);
      seen.add(q.scenarioGroupId);
      seenConcepts.add(q.conceptId);
    }
  }
  for (const q of ordered) {
    if (!seen.has(q.scenarioGroupId)) {
      result.push(q);
      seen.add(q.scenarioGroupId);
    }
  }
  return [...result, ...ordered.filter((q) => !result.includes(q))].slice(
    0,
    size,
  );
}
export function mastery(id: string, history: Attempt[]) {
  const matches = history.filter(
    (a) => questionById.get(a.id)?.conceptId === id,
  );
  const wins = matches.filter((a) => a.correct);
  const groups = new Set(
    wins.map((a) => questionById.get(a.id)?.scenarioGroupId),
  );
  if (!matches.length) return "Not Started";
  if (
    groups.size >= 2 &&
    new Set(wins.map((a) => a.session)).size >= 2 &&
    wins.length / matches.length >= 0.8
  )
    return "Mastered";
  if (wins.length / matches.length < 0.6) return "Needs Review";
  return groups.size >= 2 ? "Improving" : "Learning";
}
function priority(q: Question, h: Attempt[]) {
  const own = h.filter((a) => a.id === q.id);
  const state = mastery(q.conceptId, h);
  return (
    (own.length ? -3 : 6) +
    (state === "Needs Review" ? 5 : state === "Mastered" ? -3 : 1) +
    (own.length && Date.now() - own[own.length - 1].date > 86400000 ? 3 : 0) -
    (h.at(-1)?.id === q.id ? 20 : 0)
  );
}
function examSelection(pool: Question[], size: number, history: Attempt[]) {
  const eligible = select(pool, pool.length, history, true);
  const selected: Question[] = [];
  const multiple = eligible.find((q) => q.type === "multiple");
  if (multiple) selected.push(multiple);
  const targets = [
    Math.round(size * 0.25),
    size - 2 * Math.round(size * 0.25),
    Math.round(size * 0.25),
  ];
  ["easy", "medium", "hard"].forEach((difficulty, i) => {
    const remaining =
      targets[i] - selected.filter((q) => q.difficulty === difficulty).length;
    selected.push(
      ...eligible
        .filter((q) => q.difficulty === difficulty && !selected.includes(q))
        .slice(0, Math.max(0, remaining)),
    );
  });
  return [...selected, ...eligible.filter((q) => !selected.includes(q))].slice(
    0,
    size,
  );
}
export function makeExam(h: Attempt[], simulate = true): Exam {
  const scored = domains.flatMap((d, i) =>
    examSelection(
      examBank.filter((q) => q.domain === d.id),
      [12, 15, 17, 6][i],
      h,
    ),
  );
  const extra = domains.flatMap((d, i) =>
    examSelection(
      examBank.filter((q) => q.domain === d.id && !scored.includes(q)),
      [4, 5, 4, 2][i],
      h,
    ),
  );
  return {
    ids: shuffle([...scored, ...extra]).map((q) => q.id),
    answers: {},
    flags: [],
    index: 0,
    start: Date.now(),
    unscored: simulate ? extra.map((q) => q.id) : [],
  };
}
export const remaining = (exam: Exam, now = Date.now()) =>
  Math.max(0, 5400 - Math.floor((now - exam.start) / 1000));
export function validProgress(value: unknown): value is Progress {
  if (!value || typeof value !== "object") return false;
  const p = value as Progress;
  const strings = (items: unknown): items is string[] =>
    Array.isArray(items) && items.every((x) => typeof x === "string");
  const validAnswers = (id: string, answers: unknown) =>
    strings(answers) &&
    new Set(answers).size === answers.length &&
    answers.every((a) => questionById.get(id)?.options.some((o) => o.id === a));
  if (p.language !== undefined && p.language !== "en" && p.language !== "pt")
    return false;
  if (p.version !== 1 || !["dark", "light"].includes(p.theme)) return false;
  if (
    !Array.isArray(p.attempts) ||
    !p.attempts.every(
      (a) =>
        a &&
        questionById.has(a.id) &&
        typeof a.correct === "boolean" &&
        Number.isFinite(a.date) &&
        typeof a.session === "string" &&
        typeof a.fresh === "boolean" &&
        validAnswers(a.id, a.selected),
    )
  )
    return false;
  if (
    !strings(p.bookmarks) ||
    !p.bookmarks.every((id) => questionById.has(id)) ||
    !strings(p.lessons) ||
    !p.lessons.every((id) => concepts.some((c) => c.id === id))
  )
    return false;
  if (
    !Array.isArray(p.exams) ||
    !p.exams.every(
      (e) =>
        e &&
        Number.isFinite(e.date) &&
        Number.isFinite(e.score) &&
        e.score >= 0 &&
        e.score <= 100 &&
        Number.isFinite(e.duration) &&
        e.duration >= 0,
    )
  )
    return false;
  if (
    !p.flash ||
    typeof p.flash !== "object" ||
    Array.isArray(p.flash) ||
    !Object.entries(p.flash).every(
      ([id, due]) =>
        flashcards.some((f) => f.id === id) && Number.isFinite(due),
    )
  )
    return false;
  if (p.exam === null) return true;
  const e = p.exam;
  return (
    !!e &&
    strings(e.ids) &&
    e.ids.length === 65 &&
    new Set(e.ids).size === 65 &&
    e.ids.every((id) => questionById.has(id)) &&
    Number.isFinite(e.start) &&
    Number.isInteger(e.index) &&
    e.index >= 0 &&
    e.index < e.ids.length &&
    !!e.answers &&
    typeof e.answers === "object" &&
    Object.entries(e.answers).every(
      ([id, a]) => e.ids.includes(id) && validAnswers(id, a),
    ) &&
    strings(e.flags) &&
    e.flags.every((id) => e.ids.includes(id)) &&
    strings(e.unscored) &&
    [0, 15].includes(e.unscored.length) &&
    e.unscored.every((id) => e.ids.includes(id))
  );
}
export function loadProgress() {
  try {
    const p = JSON.parse(localStorage.getItem("aws-study-v1") || "null");
    return validProgress(p) ? p : initial;
  } catch {
    return initial;
  }
}
export const interval = (grade: string) =>
  (({ Again: 0, Hard: 1, Good: 3, Easy: 7 })[grade] || 0) * 86400000;
