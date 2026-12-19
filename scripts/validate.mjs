import fs from "node:fs";
import assert from "node:assert/strict";
const read = (p) =>
  JSON.parse(fs.readFileSync("src/data/" + p + ".json", "utf8"));
const domains = read("domains"),
  concepts = read("concepts"),
  services = read("services"),
  comparisons = read("comparisons"),
  architectures = read("architectures"),
  flashcards = read("flashcards");
const unique = (items) =>
  assert.equal(new Set(items.map((x) => x.id)).size, items.length);
for (const data of [
  domains,
  concepts,
  services,
  comparisons,
  architectures,
  flashcards,
])
  unique(data);
const ids = new Set(concepts.map((x) => x.id)),
  serviceIds = new Set(services.map((x) => x.id));
const supplement = JSON.parse(
  fs.readFileSync("scripts/exam-supplement.json", "utf8"),
);
const reviewIds = fs
  .readFileSync("scripts/review-scenarios.tsv", "utf8")
  .trim()
  .split("\n")
  .map((line) => line.split("|")[0]);
const all = domains.flatMap((d) => {
  const qs = read("questions/" + d.id);
  assert.equal(
    qs.length,
    (500 * d.weight) / 100 +
      supplement.filter((topic) => topic.domain === d.id).length +
      reviewIds.filter(
        (id) => concepts.find((c) => c.id === id)?.domain === d.id,
      ).length,
  );
  assert(read("lessons/" + d.id).every((c) => ids.has(c.id)));
  return qs;
});
unique(all);
assert.equal(
  new Set(all.map((q) => q.question.toLowerCase().replace(/\s+/g, " "))).size,
  all.length,
);
for (const q of all) {
  assert(ids.has(q.conceptId));
  assert.equal(q.correctAnswers.length, q.requiredSelections);
  unique(q.options);
  assert(q.correctAnswers.every((id) => q.options.some((o) => o.id === id)));
  assert(
    q.type === "single"
      ? q.options.length === 4 && q.requiredSelections === 1
      : q.options.length >= 5 && q.requiredSelections >= 2,
  );
  assert(q.options.every((o) => o.explanation && o.text));
  assert(
    q.explanation &&
      q.examTip &&
      q.reference.startsWith("https://docs.aws.amazon.com/"),
  );
}
for (const s of services) {
  assert(s.related.every((id) => serviceIds.has(id)));
  assert(s.flow.length >= 2 && s.diagram === s.id);
  assert(ids.has(s.id));
  assert(all.some((q) => q.conceptId === s.id));
}
for (const c of comparisons) assert(c.items.every((id) => ids.has(id)));
for (const a of architectures)
  assert(a.services.every((id) => serviceIds.has(id)));
for (const f of flashcards) assert(ids.has(f.id));
console.table(
  domains.map((d) => ({
    domain: d.name,
    questions: all.filter((q) => q.domain === d.id).length,
  })),
);
console.table(
  ["easy", "medium", "hard"].map((d) => ({
    difficulty: d,
    count: all.filter((q) => q.difficulty === d).length,
  })),
);
console.log(
  "Validated",
  all.length,
  "questions,",
  services.length,
  "services,",
  concepts.length,
  "concepts,",
  comparisons.length,
  "comparisons,",
  architectures.length,
  "architectures,",
  flashcards.length,
  "flashcards.",
);
const tokens = (text) => new Set(text.toLowerCase().match(/[a-z0-9]+/g) || []);
const similarities = [];
for (let i = 0; i < all.length; i++)
  for (let j = i + 1; j < all.length; j++) {
    if (all[i].conceptId !== all[j].conceptId) continue;
    const a = tokens(all[i].question),
      b = tokens(all[j].question);
    const overlap = [...a].filter((x) => b.has(x)).length;
    const score = overlap / new Set([...a, ...b]).size;
    if (score >= 0.75) similarities.push([all[i].id, all[j].id]);
  }
console.log(
  "Potentially similar question pairs requiring editorial review:",
  similarities.length,
);
console.log(
  "Scenario groups:",
  new Set(all.map((q) => q.scenarioGroupId)).size,
);
const details = read("learning-details");
assert.equal(Object.keys(details).length, concepts.length);
assert(concepts.every((c) => details[c.id]?.example));
for (const [id, entry] of Object.entries(details)) {
  assert(ids.has(id));
  assert(entry.how && entry.pitfall && entry.exam && entry.example);
  if (entry.flow) assert(entry.flow.length >= 2);
  assert(/^https:\/\/(docs\.)?aws\.amazon\.com\//.test(entry.reference));
}
