import { useTranslation } from "../hooks/progress";
import { useState } from "react";
import Heading from "../components/learning/Heading";
import { useProgress } from "../hooks/progress";
import { flashcards, interval } from "../utils/data";
export default function Flashcards() {
  const t = useTranslation();
  const { p, set } = useProgress();
  const [index, setIndex] = useState(0),
    [flip, setFlip] = useState(false);
  const due = flashcards.filter((f) => (p.flash[f.id] || 0) <= Date.now());
  const f = due[index % due.length];
  return (
    <>
      <Heading
        eyebrow={t("SPACED REPETITION")}
        title={t("Flashcards")}
        description={t(
          "Recall concepts, reveal the answer, and schedule your next review.",
        )}
      />
      <p>
        {due.length} {t("cards due")}
      </p>
      {f ? (
        <>
          <button
            className="card flash"
            aria-expanded={flip}
            onClick={() => setFlip(!flip)}
          >
            <span className="eyebrow">
              {flip ? t("ANSWER") : t("QUESTION")}
            </span>
            <h2 key={f.id + (flip ? "-answer" : "-question")}>
              {flip ? f.answer : f.question}
            </h2>
            {flip && <p>{f.example}</p>}
            <span className="orange">
              {t(flip ? "Click to hide answer" : "Click to reveal answer")}
            </span>
          </button>
          {flip && (
            <div className="actions">
              {["Again", "Hard", "Good", "Easy"].map((grade) => (
                <button
                  className="secondary"
                  key={grade}
                  onClick={() => {
                    set((x) => ({
                      ...x,
                      flash: {
                        ...x.flash,
                        [f.id]: Date.now() + interval(grade),
                      },
                    }));
                    setIndex((i) => (grade === "Again" ? i + 1 : i));
                    setFlip(false);
                  }}
                >
                  {t(grade)}
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="card">
          {t("All caught up! Come back when cards are due.")}
        </div>
      )}
    </>
  );
}
