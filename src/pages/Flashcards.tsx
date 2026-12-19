import { useTranslation, useProgress } from "../hooks/progress";
import { useState } from "react";
import { CheckCircle2, Layers, RotateCcw, Sparkles } from "lucide-react";
import Heading from "../components/learning/Heading";
import { flashcards, interval } from "../utils/data";

const grades = [
  { name: "Again", detail: "Repeat now", color: "again" },
  { name: "Hard", detail: "Review in 1 day", color: "hard" },
  { name: "Good", detail: "Review in 3 days", color: "good" },
  { name: "Easy", detail: "Review in 7 days", color: "easy" },
];

export default function Flashcards() {
  const t = useTranslation();
  const { p, set } = useProgress();
  const [index, setIndex] = useState(0);
  const [flip, setFlip] = useState(false);
  const due = flashcards.filter((f) => (p.flash[f.id] || 0) <= Date.now());
  const f = due[index % due.length];
  const scheduled = flashcards.length - due.length;
  return (
    <>
      <Heading
        eyebrow={t("SPACED REPETITION")}
        title={t("Flashcards")}
        description={t(
          "Recall concepts, reveal the answer, and schedule your next review.",
        )}
      />
      <div className="flash-workspace">
        <section className="flash-main">
          {f ? (
            <>
              <div className="session-progress-heading">
                <span>
                  {due.length} {t("cards due")}
                </span>
                <span>
                  {scheduled}/{flashcards.length} {t("Scheduled for later")}
                </span>
              </div>
              <div className="progress mb-5">
                <div
                  style={{ width: `${(scheduled / flashcards.length) * 100}%` }}
                />
              </div>
              <button
                type="button"
                className={`card flash ${flip ? "flash-revealed" : ""}`}
                aria-expanded={flip}
                onClick={() => setFlip(!flip)}
              >
                <span className="flash-icon">
                  <Layers size={24} />
                </span>
                <span className="eyebrow">
                  {flip ? t("ANSWER") : t("QUESTION")}
                </span>
                <h2 key={f.id + (flip ? "-answer" : "-question")}>
                  {t(flip ? f.answer : f.question)}
                </h2>
                {flip && <p>{t(f.example)}</p>}
                <span className="flash-reveal">
                  <RotateCcw size={15} />
                  {t(flip ? "Click to hide answer" : "Click to reveal answer")}
                </span>
              </button>
              {flip && (
                <div className="flash-grades">
                  <h3>{t("How well did you remember?")}</h3>
                  <div>
                    {grades.map((grade) => (
                      <button
                        className={`grade-button ${grade.color}`}
                        key={grade.name}
                        onClick={() => {
                          set((x) => ({
                            ...x,
                            flash: {
                              ...x.flash,
                              [f.id]: Date.now() + interval(grade.name),
                            },
                          }));
                          setIndex((i) => (grade.name === "Again" ? i + 1 : i));
                          setFlip(false);
                        }}
                      >
                        <strong>{t(grade.name)}</strong>
                        <small>{t(grade.detail)}</small>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="card flash-complete">
              <CheckCircle2 size={40} className="green" />
              <h2>{t("All caught up! Come back when cards are due.")}</h2>
            </div>
          )}
        </section>
        <aside className="card session-preview flash-summary">
          <div className="metric-icon violet">
            <Sparkles size={21} />
          </div>
          <h3>{t("Next review")}</h3>
          <div className="preview-count">
            <strong>{due.length}</strong>
            <span>{t("cards due")}</span>
          </div>
          <div className="list-row">
            <span>{t("Reviewed cards")}</span>
            <strong>{Object.keys(p.flash).length}</strong>
          </div>
          <div className="list-row">
            <span>{t("Scheduled for later")}</span>
            <strong>{scheduled}</strong>
          </div>
        </aside>
      </div>
    </>
  );
}
