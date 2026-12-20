import { domains, questions, type Attempt } from "./data";
const byId = new Map(questions.map(q => [q.id,q]));
export function latestAnswers(history: Attempt[]) {
  const latest = new Map<string,Attempt>();
  for (const a of history) {
    if (a.selected.length !== byId.get(a.id)?.requiredSelections) continue;
    latest.delete(a.id);
    latest.set(a.id,a);
  }
  return latest;
}
export function readiness(history: Attempt[]) {
  const recent = [...latestAnswers(history).values()];
  const rows = domains.map(domain => {
    const sample = recent.filter(a => byId.get(a.id)?.domain === domain.id).slice(-20);
    const count = sample.length;
    const accuracy = count ? 100 * sample.filter(a => a.correct).length / count : 0;
    return {...domain, count, accuracy};
  });
  const incomplete = rows.filter(r => r.count < 10);
  const target = incomplete.length
    ? incomplete.sort((a,b)=>a.count-b.count)[0]
    : [...rows].sort((a,b)=>a.accuracy-b.accuracy)[0];
  const score = incomplete.length ? null : rows.reduce((sum,r)=>sum+r.accuracy*r.weight/100,0);
  return {rows, target, score};
}
