import {it,expect} from "vitest";
import {decisions} from "../utils/decisions";
import {pairedQuestions} from "../utils/scenarios";
import {concepts,questions,makeExam,correct} from "../utils/data";
import {translate} from "../utils/language";

it("covers every lesson exactly once and preserves unique IDs",()=>{
  expect(new Set(decisions.map(q=>q.conceptId))).toEqual(new Set(concepts.map(c=>c.id)));
  expect(decisions.length).toBe(concepts.length);
  expect(new Set(questions.map(q=>q.id)).size).toBe(questions.length);
});
it("offers distinct options with Portuguese scenarios and rationales",()=>{
  for(const q of [...decisions,...pairedQuestions]){
    expect(translate("pt",q.question)).not.toBe(q.question);
    expect(new Set(q.options.map(o=>o.text)).size).toBe(q.requiredSelections+3);
    expect(new Set(q.options.map(o=>o.id)).size).toBe(q.options.length);
    for(const o of q.options) expect(translate("pt",o.explanation)).not.toBe(o.explanation);
    expect(correct(q,q.correctAnswers)).toBe(true);
    expect(correct(q,q.correctAnswers.slice(1))).toBe(false);
  }
});
it("keeps the short drills out of the mock exam",()=>{
  const exam=makeExam([]);
  expect(exam.ids.some(id=>id.startsWith("decision-"))).toBe(false);
});
