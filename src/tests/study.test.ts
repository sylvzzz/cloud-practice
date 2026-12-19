import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import App from "../components/layout/App";
import { translate } from "../utils/language";
import { describe,expect,it,vi } from "vitest";
import {
correct,
initial,
interval,
loadProgress,
makeExam,
mastery,
questions,
remaining,
select,
shuffle,
validProgress,
} from "../utils/data";
describe("study engine", () => {
  it("selects unique questions", () => {
    const q = select(questions, 65);
    expect(q).toHaveLength(65);
    expect(new Set(q.map((x) => x.id)).size).toBe(65);
  });
  it("shuffles options without changing correctness", () => {
    const q = questions[0];
    expect(
      correct({ ...q, options: shuffle(q.options) }, q.correctAnswers),
    ).toBe(true);
  });
  it("scores single and multiple response exactly", () => {
    for (const q of [
      questions.find((q) => q.type === "single")!,
      questions.find((q) => q.type === "multiple")!,
    ]) {
      expect(correct(q, q.correctAnswers)).toBe(true);
      expect(correct(q, [])).toBe(false);
      expect(correct(q, [...q.correctAnswers, "invalid"])).toBe(false);
    }
  });
  it("selects 50 weighted scored questions and 15 hidden questions", () => {
    const e = makeExam([]);
    expect(e.ids).toHaveLength(65);
    expect(new Set(e.ids).size).toBe(65);
    expect(e.unscored).toHaveLength(15);
    const scored = questions.filter(
      (q) => e.ids.includes(q.id) && !e.unscored.includes(q.id),
    );
    expect(
      ["cloud-concepts", "security", "technology", "billing"].map(
        (d) => scored.filter((q) => q.domain === d).length,
      ),
    ).toEqual([12, 15, 17, 6]);
  });
  it("uses timestamp for recovery and expiry", () => {
    const e = makeExam([]);
    expect(remaining(e, e.start + 60000)).toBe(5340);
    expect(remaining(e, e.start + 5400000)).toBe(0);
    expect(
      validProgress(JSON.parse(JSON.stringify({ ...initial, exam: e }))),
    ).toBe(true);
  });
  it("rejects invalid progress and accepts exported progress", () => {
    expect(validProgress({ version: 2 })).toBe(false);
    expect(validProgress(JSON.parse(JSON.stringify(initial)))).toBe(true);
  });
  it("does not master a single repeated question", () => {
    const q = questions[0];
    const attempts = Array.from({ length: 10 }, (_, i) => ({
      id: q.id,
      correct: true,
      date: i,
      selected: q.correctAnswers,
      session: String(i),
      fresh: i === 0,
    }));
    expect(mastery(q.conceptId, attempts)).not.toBe("Mastered");
  });
  it("provides spaced recall intervals", () => {
    expect(interval("Again")).toBe(0);
    expect(interval("Easy")).toBeGreaterThan(interval("Good"));
  });
  it("selects adaptive questions without duplicate IDs", () => {
    const q = select(questions, 30, [], true);
    expect(new Set(q.map((x) => x.id)).size).toBe(30);
  });
});

it("validates malformed progress without accepting invalid exam references", () => {
  const malformed = {...initial, exams: [null]};
  expect(validProgress(malformed)).toBe(false);
  const exam = makeExam([]);
  expect(validProgress({...initial, exam: {...exam, index: 65}})).toBe(false);
  expect(validProgress({...initial, exam: {...exam, answers: {bad: ["a"]}}})).toBe(false);
});

it("requires correct answers from distinct scenarios and sessions for mastery", () => {
  const first = questions[0];
  const second = questions.find(q=>q.conceptId===first.conceptId && q.scenarioGroupId!==first.scenarioGroupId)!;
  const attempts = [first,second].map((q,i)=>({id:q.id, correct:true, date:100+i, session:String(i),fresh:true,selected:q.correctAnswers}));
  expect(mastery(first.conceptId,attempts)).toBe("Mastered");
});

it("restores local storage and recovers from malformed JSON", () => {
  const saved = {...initial, bookmarks: [questions[0].id], exam: makeExam([])};
  const storage = { getItem: vi.fn().mockReturnValue(JSON.stringify(saved)) };
  vi.stubGlobal("localStorage", storage);
  try {
    expect(loadProgress()).toEqual(saved);
    storage.getItem.mockReturnValue("{bad");
    expect(loadProgress()).toEqual(initial);
  } finally { vi.unstubAllGlobals(); }
});


it("preserves language preferences and accepts progress saved before localization", () => {
  const { language, ...legacy } = initial;
  expect(validProgress(legacy)).toBe(true);
  expect(validProgress({ ...legacy, language: "pt" })).toBe(true);
  expect(validProgress({ ...legacy, language: "invalid" })).toBe(false);
  expect(translate(language, "Settings")).toBe("Settings");
  expect(translate("pt", "Settings")).toBe("Definições");
  expect(translate("pt", "Amazon EC2")).toBe("Amazon EC2");
  const storage = { getItem: vi.fn().mockReturnValue(JSON.stringify({ ...legacy, language: "pt" })) };
  vi.stubGlobal("localStorage", storage);
  try {
    expect(loadProgress().language).toBe("pt");
  } finally {
    vi.unstubAllGlobals();
  }
});

it("renders settings and navigation using the saved language", () => {
  const storage = { getItem: vi.fn().mockReturnValue(JSON.stringify({ ...initial, language: "pt" })) };
  vi.stubGlobal("localStorage", storage);
  try {
    const renderSettings = () => renderToStaticMarkup(
      createElement(MemoryRouter, { initialEntries: ["/settings"] },
        createElement(Routes, null,
          createElement(Route, { path: "/:page?", element: createElement(App) }),
        ),
      ),
    );
    const portuguese = renderSettings();
    expect(portuguese).toContain("Definições");
    expect(portuguese).toContain("Idioma da interface");
    expect(portuguese).toContain("Prática inteligente");
    expect(portuguese).toContain('value="pt" lang="pt" selected=""');
    storage.getItem.mockReturnValue(JSON.stringify(initial));
    const english = renderSettings();
    expect(english).toContain("Interface language");
    expect(english).toContain("Smart Practice");
    expect(english).toContain('value="en" lang="en" selected=""');
  } finally {
    vi.unstubAllGlobals();
  }
});
