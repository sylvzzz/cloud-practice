import { useTranslation } from "../hooks/progress";
import { Clock, Flag, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import Heading from "../components/learning/Heading";
import QuestionView from "../components/questions/QuestionView";
import { pct, useProgress } from "../hooks/progress";
import {
  correct,
  domains,
  makeExam,
  Progress,
  questions,
  remaining,
} from "../utils/data";
export default function Exams() {
  const t = useTranslation();
  const { p, set } = useProgress();
  const e = p.exam;
  const [now, setNow] = useState(Date.now()),
    [result, setResult] = useState<{
      ids: string[];
      answers: Record<string, string[]>;
      unscored: string[];
    } | null>(null),
    [simulate, setSimulate] = useState(true);
  const time = e ? remaining(e, now) : 0;
  function finish() {
    if (!e) return;
    const attempts = e.ids.map((id) => ({
      id,
      correct: correct(
        questions.find((q) => q.id === id)!,
        e.answers[id] || [],
      ),
      selected: e.answers[id] || [],
      date: Date.now(),
      session: String(e.start),
      fresh: !p.attempts.some((a) => a.id === id),
    }));
    const scored = attempts.filter((a) => !e.unscored.includes(a.id));
    setResult(e);
    set((x) => ({
      ...x,
      exam: null,
      attempts: [...x.attempts, ...attempts],
      exams: [
        ...x.exams,
        {
          date: Date.now(),
          score: pct(scored),
          duration: Math.min(5400, Math.floor((Date.now() - e.start) / 1000)),
        },
      ],
    }));
  }
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (e && time === 0) finish();
  }, [time, e?.start]);
  const update = (patch: Partial<NonNullable<Progress["exam"]>>) =>
    set((x) => ({ ...x, exam: x.exam ? { ...x.exam, ...patch } : null }));
  return (
    <>
      <Heading
        eyebrow={t("EXAM SIMULATOR")}
        title={t("Mock Exams")}
        description={t(
          "Experience a timed CLF-C02 session with realistic exam rules.",
        )}
      />
      {e ? (
        <>
          <div className="exam-header card">
            <span>
              <Clock size={18} /> {Math.floor(time / 60)}:
              {String(time % 60).padStart(2, "0")}
            </span>
            <span>
              {
                e.ids.filter(
                  (id) =>
                    e.answers[id]?.length ===
                    questions.find((q) => q.id === id)?.requiredSelections,
                ).length
              }
              {t("/65 answered")}
            </span>
            <button
              className="secondary"
              onClick={() =>
                update({
                  flags: e.flags.includes(e.ids[e.index])
                    ? e.flags.filter((id) => id !== e.ids[e.index])
                    : [...e.flags, e.ids[e.index]],
                })
              }
            >
              <Flag size={17} />{" "}
              {e.flags.includes(e.ids[e.index])
                ? t("Flagged")
                : t("Flag for review")}
            </button>
          </div>
          <QuestionView
            exam
            q={questions.find((q) => q.id === e.ids[e.index])!}
            answer={e.answers[e.ids[e.index]] || []}
            change={(a) =>
              update({ answers: { ...e.answers, [e.ids[e.index]]: a } })
            }
          />
          <div className="actions">
            <button
              className="secondary"
              disabled={!e.index}
              onClick={() => update({ index: e.index - 1 })}
            >
              {t("Previous")}
            </button>
            <button
              className="secondary"
              disabled={e.index === 64}
              onClick={() => update({ index: e.index + 1 })}
            >
              {t("Next")}
            </button>
            <button
              className="primary"
              onClick={() => {
                if (confirm(t("Finish and score this exam?"))) finish();
              }}
            >
              {t("Finish exam")}
            </button>
          </div>
          <div className="navigator card">
            {e.ids.map((id, i) => (
              <button
                key={id}
                aria-label={t("Question ") + (i + 1)}
                aria-current={i === e.index ? "step" : undefined}
                className={
                  (i === e.index ? "current " : "") +
                  (e.answers[id]?.length ===
                  questions.find((q) => q.id === id)?.requiredSelections
                    ? "answered "
                    : "") +
                  (e.flags.includes(id) ? "flagged" : "")
                }
                onClick={() => update({ index: i })}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </>
      ) : result ? (
        <>
          <div className="card">
            <h2>{t("Exam results")}</h2>
            <div className="large-score">
              {Math.round(
                (result.ids.filter(
                  (id) =>
                    !result.unscored.includes(id) &&
                    correct(
                      questions.find((q) => q.id === id)!,
                      result.answers[id] || [],
                    ),
                ).length /
                  (result.ids.length - result.unscored.length)) *
                  100,
              )}
              %
            </div>
            <p>
              {
                result.ids.filter(
                  (id) =>
                    !result.unscored.includes(id) &&
                    correct(
                      questions.find((q) => q.id === id)!,
                      result.answers[id] || [],
                    ),
                ).length
              }{" "}
              {t("scored correct ·")}{" "}
              {
                result.ids.filter(
                  (id) =>
                    !result.unscored.includes(id) &&
                    !correct(
                      questions.find((q) => q.id === id)!,
                      result.answers[id] || [],
                    ) &&
                    result.answers[id]?.length,
                ).length
              }{" "}
              {t("scored incorrect ·")}{" "}
              {result.ids.filter((id) => !result.answers[id]?.length).length}{" "}
              {t("unanswered ·")}{" "}
              {Math.round((p.exams.at(-1)?.duration || 0) / 60)}{" "}
              {t("minutes used")}
            </p>
            <div className="form-grid">
              {domains.map((d) => {
                const ids = result.ids.filter(
                  (id) =>
                    !result.unscored.includes(id) &&
                    questions.find((q) => q.id === id)?.domain === d.id,
                );
                return (
                  <div key={d.id}>
                    <span>{t(d.name)}</span>
                    <div className="progress">
                      <div
                        style={{
                          width:
                            (100 *
                              ids.filter((id) =>
                                correct(
                                  questions.find((q) => q.id === id)!,
                                  result.answers[id] || [],
                                ),
                              ).length) /
                              ids.length +
                            "%",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <p>
              {t(
                "85% is an educational preparation goal. AWS reports scaled scores from 100 to 1000, with 700 required to pass. There is no guaranteed direct percentage conversion.",
              )}
            </p>
            <button className="primary" onClick={() => setResult(null)}>
              {t("Return to exams")}
            </button>
          </div>
          {result.ids.map((id) => (
            <QuestionView
              key={id}
              q={questions.find((q) => q.id === id)!}
              answer={result.answers[id] || []}
              change={() => {}}
              feedback
            />
          ))}
        </>
      ) : (
        <div className="card setup">
          <Timer size={36} className="orange" />
          <h2>{t("Full-length CLF-C02 exam")}</h2>
          <p>{t("65 questions · 90 minutes · No feedback until submission")}</p>
          <label className="option">
            <input
              type="checkbox"
              checked={simulate}
              onChange={(e) => setSimulate(e.target.checked)}
            />{" "}
            {t("Simulate 15 hidden unscored questions")}
          </label>
          <p>{t("Your answers and timer persist through page refreshes.")}</p>
          <button
            className="primary"
            onClick={() => {
              setNow(Date.now());
              set((x) => ({ ...x, exam: makeExam(x.attempts, simulate) }));
            }}
          >
            {t("Begin mock exam")}
          </button>
          <h3>{t("Exam history")}</h3>
          {p.exams.map((x, i) => (
            <div className="list-row" key={i}>
              {new Date(x.date).toLocaleDateString(
                p.language === "pt" ? "pt-PT" : undefined,
              )}
              <strong>{x.score}%</strong>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
