import { useTranslation } from "../../hooks/progress";
import { Bookmark, CheckCircle2, CircleAlert, Lightbulb } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { title, useProgress } from "../../hooks/progress";
import {
  comparisons,
  concepts,
  correct,
  Question,
  shuffle,
} from "../../utils/data";
import Diagram from "../diagrams/Diagram";
export default function QuestionView({
  q,
  answer,
  change,
  feedback = false,
  exam = false,
}: {
  q: Question;
  answer: string[];
  change: (a: string[]) => void;
  feedback?: boolean;
  exam?: boolean;
}) {
  const t = useTranslation();
  const { p, set } = useProgress();
  const [removed,remove] = useState<Record<string,string[]>>({});
  const excluded=removed[q.id]??[];
  const opts = useMemo(() => shuffle(q.options), [q.id]);
  return (
    <div className="card question" key={q.id}>
      {!exam && (
        <div className="chips question-meta">
          <span className="badge">{t(title(q.domain))}</span>
          <span className="badge">{t(q.difficulty)}</span>
          <button
            aria-label={t("Bookmark question")}
            aria-pressed={p.bookmarks.includes(q.id)}
            className={
              "icon-button " + (p.bookmarks.includes(q.id) ? "orange" : "")
            }
            onClick={() =>
              set((x) => ({
                ...x,
                bookmarks: x.bookmarks.includes(q.id)
                  ? x.bookmarks.filter((id) => id !== q.id)
                  : [...x.bookmarks, q.id],
              }))
            }
          >
            <Bookmark
              size={20}
              fill={p.bookmarks.includes(q.id) ? "currentColor" : "none"}
            />
          </button>
        </div>
      )}
      <h2>{t(q.question)}</h2>
      <p>
        {t(
          q.requiredSelections === 1
            ? "Select ONE answer."
            : "Select TWO answers.",
        )}
      </p>
      <div className="options">
        {opts.map((o) => (
          <div className="choice-row" key={o.id}>
          <label
            className={
              "option " + (!feedback && excluded.includes(o.id) ? "excluded " : "") +
              (answer.includes(o.id) ? "chosen " : "") +
              (feedback
                ? q.correctAnswers.includes(o.id)
                  ? "right"
                  : answer.includes(o.id)
                    ? "wrong"
                    : ""
                : "")
            }
          >
            <input
              disabled={
                feedback || excluded.includes(o.id) ||
                (q.type === "multiple" &&
                  !answer.includes(o.id) &&
                  answer.length >= q.requiredSelections)
              }
              type={q.type === "single" ? "radio" : "checkbox"}
              name={q.id}
              checked={answer.includes(o.id)}
              onChange={() =>
                change(
                  q.type === "single"
                    ? [o.id]
                    : answer.includes(o.id)
                      ? answer.filter((x) => x !== o.id)
                      : [...answer, o.id],
                )
              }
            />
            <div>
              <span>{t(o.text)}</span>
              {feedback && (
                <p className="answer-explanation">{t(o.explanation)}</p>
              )}
            </div>
            {feedback && q.correctAnswers.includes(o.id) && (
              <CheckCircle2
                aria-label={t("Correct answer")}
                className="option-status green"
                size={20}
              />
            )}
            {feedback &&
              !q.correctAnswers.includes(o.id) &&
              answer.includes(o.id) && (
                <CircleAlert
                  aria-label={t("Incorrect")}
                  className="option-status danger"
                  size={20}
                />
              )}
          </label>
          {!feedback && <button className="eliminate" disabled={answer.includes(o.id)}
            aria-pressed={excluded.includes(o.id)}
            aria-label={(p.language==="pt"?"Riscar ou repor ":"Strike or restore ")+t(o.text)}
            onClick={()=>remove({...removed,[q.id]:excluded.includes(o.id)?excluded.filter(id=>id!==o.id):[...excluded,o.id]})}>
            {excluded.includes(o.id)?(p.language==="pt"?"Repor":"Undo"):(p.language==="pt"?"Riscar":"Strike")}
          </button>}
          </div>
        ))}
      </div>
      {feedback && (
        <>
          <div
            className={`answer-feedback ${correct(q, answer) ? "success" : "review"}`}
            role="status"
          >
            <h3>
              {correct(q, answer) ? (
                <CheckCircle2 size={22} />
              ) : (
                <CircleAlert size={22} />
              )}
              {correct(q, answer) ? t("Correct!") : t("Review this concept")}
            </h3>
            <p>{t(q.explanation)}</p>
            <div className="exam-tip">
              <Lightbulb size={19} />
              <div>
                <strong>{t("Exam tip")}</strong>
                <p>{t(q.examTip)}</p>
              </div>
            </div>
          </div>
          {!correct(q, answer) &&
            concepts.find((c) => c.id === q.conceptId) && (
              <>
                <Diagram
                  name={concepts.find((c) => c.id === q.conceptId)!.name}
                  flow={concepts.find((c) => c.id === q.conceptId)!.flow}
                />
                {comparisons
                  .filter((c) => c.items.includes(q.conceptId))
                  .slice(0, 1)
                  .map((c) => (
                    <div key={c.id}>
                      <h3>{t("Related comparison")}</h3>
                      <div className="compare-grid">
                        {c.items.map((id) => {
                          const item = concepts.find((x) => x.id === id)!;
                          return (
                            <div key={id}>
                              <strong>{t(item.name)}</strong>
                              <p>{t(item.summary)}</p>
                              <Diagram name={item.name} flow={item.flow} />
                            </div>
                          );
                        })}
                      </div>
                      <Link to={"/compare?id=" + c.id}>
                        {t("Open comparison →")}
                      </Link>
                    </div>
                  ))}
              </>
            )}
          <div className="chips">
            <Link className="secondary" to={"/learn?id=" + q.conceptId}>
              {t("Review concept")}
            </Link>
            <a
              className="secondary"
              href={q.reference}
              target="_blank"
              rel="noreferrer"
            >
              {t("AWS documentation ↗")}
            </a>
          </div>
        </>
      )}
    </div>
  );
}
