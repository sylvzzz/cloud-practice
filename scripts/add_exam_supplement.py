"""Append exam-guide topics and original scenarios without changing base question IDs."""
import json
import pathlib
import re

root = pathlib.Path(__file__).resolve().parents[1] / "src/data"
source = pathlib.Path(__file__).with_name("exam-supplement.json")

def read(path):
    return json.loads((root / (path + ".json")).read_text())

def save(path, data):
    (root / (path + ".json")).write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")

def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")

def add_if_missing(items, value):
    if not any(item["id"] == value["id"] for item in items):
        items.append(value)

def append_supplement():
    topics = json.loads(source.read_text())
    concepts = read("concepts")
    services = read("services")
    cards = read("flashcards")
    details = read("learning-details")
    for topic in topics:
        id = slug(topic["name"])
        concept = {key: topic[key] for key in ["name", "domain", "summary", "example", "flow", "reference"]}
        concept.update(id=id, diagram=id)
        add_if_missing(concepts, concept)
        add_if_missing(services, {**concept, "category": topic["category"], "pricing": topic["pricing"], "gcp": "", "related": topic["related"], "avoid": topic["pitfall"], "features": [topic["summary"], topic["how"]]})
        add_if_missing(cards, {"id": id, "question": "What is " + topic["name"] + " used for?", "answer": topic["summary"], "example": topic["example"]})
        details[id] = {key: topic[key] for key in ["how", "example", "pitfall", "exam", "reference"]}
        path = "lessons/" + topic["domain"]
        lessons = read(path)
        add_if_missing(lessons, concept)
        save(path, lessons)
    by_id = {c["id"]: c for c in concepts}
    for topic in topics:
        id = slug(topic["name"])
        path = "questions/" + topic["domain"]
        questions = read(path)
        ids = [id, *topic["distractors"]]
        options = [{"id": chr(97 + i), "text": by_id[key]["name"], "explanation": by_id[key]["summary"] + "."} for i, key in enumerate(ids)]
        add_if_missing(questions, {"id": topic["domain"] + "-supplement-" + id, "domain": topic["domain"], "difficulty": "medium", "conceptId": id, "scenarioGroupId": id + "-authored", "services": [by_id[key]["name"] for key in ids], "type": "single", "requiredSelections": 1, "question": topic["question"], "options": options, "correctAnswers": ["a"], "explanation": topic["how"], "examTip": topic["exam"], "reference": topic["reference"]})
        save(path, questions)
    for line in pathlib.Path(__file__).with_name("review-scenarios.tsv").read_text().splitlines():
        id, prompt, wrong = line.split("|")
        concept = by_id[id]
        path = "questions/" + concept["domain"]
        questions = read(path)
        keys = [*wrong.split(";"), id]
        options = [{"id": chr(97 + i), "text": by_id[key]["name"], "explanation": by_id[key]["summary"] + "."} for i, key in enumerate(keys)]
        add_if_missing(questions, {"id": concept["domain"] + "-review-" + id, "domain": concept["domain"], "difficulty": "medium", "conceptId": id, "scenarioGroupId": id + "-review-scenario", "services": [by_id[key]["name"] for key in keys], "type": "single", "requiredSelections": 1, "question": prompt, "options": options, "correctAnswers": ["d"], "explanation": details[id]["how"], "examTip": details[id]["exam"], "reference": details[id]["reference"] if details[id]["reference"].startswith("https://docs.aws.amazon.com/") else concept["reference"]})
        save(path, questions)
    save("concepts", concepts)
    save("services", services)
    for card in cards:
        card["example"] = details[card["id"]]["example"]
    save("flashcards", cards)
    save("learning-details", details)

if __name__ == "__main__":
    append_supplement()
