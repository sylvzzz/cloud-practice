import { useTranslation, pct, useProgress } from "../hooks/progress";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  ClipboardList,
  Flag,
  Timer,
} from "lucide-react";
import { useEffect, useState } from "react";
import Heading from "../components/learning/Heading";
import QuestionView from "../components/questions/QuestionView";
import {
  correct,
  domains,
  makeExam,
  Progress,
  questions,
  remaining,
} from "../utils/data";

const questionById = new Map(questions.map((q) => [q.id, q]));

export default function Exams() {
  const t = useTranslation();
  const { p, set } = useProgress();
  const e = p.exam;
  const [now, setNow] = useState(Date.now());
  const [result, setResult] = useState<Progress["exam"]>(null);
  const [simulate, setSimulate] = useState(true);
  const [reviewFilter, setReviewFilter] = useState("all");
  const [expanded, setExpanded] = useState("");
  const time = e ? remaining(e, now) : 0;
  const isAnswered = (id: string) =>
    e?.answers[id]?.length === questionById.get(id)?.requiredSelections;
  const answered = e?.ids.filter(isAnswered).length ?? 0;
  const pt=p.language==="pt";
  const pending=(e?.ids.length??0)-answered;
  const scored =
    result?.ids.filter((id) => !result.unscored.includes(id)) ?? [];
  const isCorrect = (id: string) =>
    correct(questionById.get(id)!, result?.answers[id] || []);
  const wins = scored.filter(isCorrect).length;
  const misses = scored.filter(
    (id) => !isCorrect(id) && result?.answers[id]?.length,
  ).length;
  const score = scored.length ? Math.round((wins / scored.length) * 100) : 0;
  function finish() {
    if (!e) return;
    const attempts = e.ids.map((id) => ({
      id,
      correct: correct(questionById.get(id)!, e.answers[id] || []),
      selected: e.answers[id] || [],
      date: Date.now(),
      session: String(e.start),
      fresh: !p.attempts.some((a) => a.id === id),
    }));
    const graded = attempts.filter((a) => !e.unscored.includes(a.id));
    setResult(e);
    setExpanded("");
    setReviewFilter("all");
    set((x) =>
      x.exam?.start !== e.start
        ? x
        : {
            ...x,
            exam: null,
            attempts: [...x.attempts, ...attempts],
            exams: [
              ...x.exams,
              {
                date: Date.now(),
                score: pct(graded),
                duration: Math.min(
                  5400,
                  Math.floor((Date.now() - e.start) / 1000),
                ),
              },
            ],
          },
    );
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    if (!e) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [e?.start]);
  useEffect(() => {
    if (e && time === 0) finish();
  }, [time, e?.start]);
  const update = (patch: Partial<NonNullable<Progress["exam"]>>) =>
    set((x) => ({ ...x, exam: x.exam ? { ...x.exam, ...patch } : null }));
  const goTo = (index: number) => {
    update({ index });
    window.scrollTo(0, 0);
  };
  function jump(flagged:boolean){
    if(!e) return;
    for(let n=1;n<=e.ids.length;n++){
      const index=(e.index+n)%e.ids.length;
      if(flagged?e.flags.includes(e.ids[index]):!isAnswered(e.ids[index])){ goTo(index); return; }
    }
  }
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
          <div className="exam-header card exam-session-header">
            <div className={"exam-clock" + (time < 300 ? " danger" : "")}>
              <Clock size={23} />
              <strong>
                {Math.floor(time / 60)}:{String(time % 60).padStart(2, "0")}
              </strong>
            </div>
            <div className="exam-answer-progress">
              <span>
                {answered}
                {t("/65 answered")}
              </span>
              {pending>0 && <small>{Math.floor(time/pending)} {pt?"s por pergunta restante":"s per remaining question"}</small>}
              <div className="progress">
                <div style={{ width: `${(answered / e.ids.length) * 100}%` }} />
              </div>
            </div>
            <button
              className="secondary"
              aria-pressed={e.flags.includes(e.ids[e.index])}
              onClick={() =>
                update({
                  flags: e.flags.includes(e.ids[e.index])
                    ? e.flags.filter((id) => id !== e.ids[e.index])
                    : [...e.flags, e.ids[e.index]],
                })
              }
            >
              <Flag size={17} />
              {e.flags.includes(e.ids[e.index])
                ? t("Flagged")
                : t("Flag for review")}
            </button>
          </div>
          <div className="exam-workspace">
            <div className="exam-question-area">
              <div className="session-progress-heading">
                {t("Question")} {e.index + 1} {t("of")} {e.ids.length}
              </div>
              <QuestionView
                key={e.start}
                exam
                q={questionById.get(e.ids[e.index])!}
                answer={e.answers[e.ids[e.index]] || []}
                change={(a) =>
                  update({ answers: { ...e.answers, [e.ids[e.index]]: a } })
                }
              />
              <div className="actions question-actions">
                <button
                  className="secondary"
                  disabled={!e.index}
                  onClick={() => goTo(e.index - 1)}
                >
                  {t("Previous")}
                </button>
                <button
                  className="primary"
                  disabled={e.index === e.ids.length - 1}
                  onClick={() => goTo(e.index + 1)}
                >
                  {t("Next")} <ArrowRight size={16} />
                </button>
              </div>
            </div>
            <aside className="card exam-navigation">
              <h3>{t("Question navigator")}</h3>
              <div className="exam-jump">
                <button className="secondary" disabled={!pending} onClick={()=>jump(false)}>{pt?"Por concluir":"Incomplete"} · {pending}</button>
                <button className="secondary" disabled={!e.flags.length} onClick={()=>jump(true)}>{pt?"Marcadas":"Flagged"} · {e.flags.length}</button>
              </div>
              <div className="navigator">
                {e.ids.map((id, i) => (
                  <button
                    key={id}
                    aria-label={`${t("Question ")}${i + 1}${isAnswered(id) ? `, ${t("Answered")}` : ""}${e.flags.includes(id) ? `, ${t("Flagged")}` : ""}`}
                    aria-current={i === e.index ? "step" : undefined}
                    className={
                      (i === e.index ? "current " : "") +
                      (isAnswered(id) ? "answered " : "") +
                      (e.flags.includes(id) ? "flagged" : "")
                    }
                    onClick={() => goTo(i)}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <div className="navigator-legend">
                <span>
                  <i className="legend-dot correct" />
                  {t("Answered")}
                </span>
                <span>
                  <i className="legend-dot m4" />
                  {t("Unanswered")}
                </span>
                <span>
                  <Flag size={12} />
                  {t("Flagged")}
                </span>
              </div>
              <button
                className="secondary"
                onClick={() => {
                  if (confirm((pt?"Por concluir":"Incomplete")+" · "+pending+"\n"+(pt?"Marcadas":"Flagged")+" · "+e.flags.length+"\n\n"+t("Finish and score this exam?"))) finish();
                }}
              >
                {t("Finish exam")}
              </button>
            </aside>
          </div>
        </>
      ) : result ? (
        <>
          <section className="card exam-results">
            <div className="exam-score-panel">
              <h2>{t("Exam results")}</h2>
              <div
                className="result-ring"
                style={{
                  background: `conic-gradient(var(--chart-correct) ${score}%, var(--surface2) 0)`,
                }}
              >
                <div>
                  <strong>{score}%</strong>
                  <small>{t("Score (%)")}</small>
                </div>
              </div>
              <p>
                {Math.round((p.exams.at(-1)?.duration || 0) / 60)}{" "}
                {t("minutes used")}
              </p>
            </div>
            <div className="exam-result-details">
              <div className="result-breakdown">
                <div>
                  <strong className="green">{wins}</strong>
                  <small>{t("Correct")}</small>
                </div>
                <div>
                  <strong className="danger">{misses}</strong>
                  <small>{t("Incorrect")}</small>
                </div>
                <div>
                  <strong>{scored.length - wins - misses}</strong>
                  <small>{t("Unanswered")}</small>
                </div>
              </div>
              <h3>{t("Accuracy by domain")}</h3>
              {domains.map((d) => {
                const ids = scored.filter(
                  (id) => questionById.get(id)?.domain === d.id,
                );
                const percent = Math.round(
                  (ids.filter(isCorrect).length / ids.length) * 100,
                );
                return (
                  <div key={d.id} className="comparison-stat">
                    <div>
                      <span>{t(d.name)}</span>
                      <strong>{percent}%</strong>
                    </div>
                    <div className="accuracy-track">
                      <div style={{ width: `${percent}%` }} />
                      <span className="accuracy-target" />
                    </div>
                  </div>
                );
              })}
              <p className="chart-note">
                {t(
                  "85% is an educational preparation goal. AWS reports scaled scores from 100 to 1000, with 700 required to pass. There is no guaranteed direct percentage conversion.",
                )}
              </p>
              <button className="primary mt-4" onClick={() => setResult(null)}>
                {t("Return to exams")}
              </button>
            </div>
          </section>
          <section className="card exam-review mt-5">
            <div className="panel-heading">
              <h2>{t("Exam review")}</h2>
              <select
                aria-label={t("Exam review")}
                value={reviewFilter}
                onChange={(event) => {
                  setReviewFilter(event.target.value);
                  setExpanded("");
                }}
              >
                <option value="all">{t("All questions")}</option>
                <option value="wrong">{t("Incorrect or unanswered")}</option>
              </select>
            </div>
            {result.ids.map((id, index) => {
              if (reviewFilter === "wrong" && isCorrect(id)) return null;
              const q = questionById.get(id)!;
              return (
                <div className="exam-review-item" key={id}>
                  <button
                    className="exam-review-toggle"
                    aria-expanded={expanded === id}
                    onClick={() => setExpanded(expanded === id ? "" : id)}
                  >
                    <span
                      className={`review-number ${isCorrect(id) ? "green" : "danger"}`}
                    >
                      {index + 1}
                    </span>
                    <span>{t(q.question)}</span>
                    {result.unscored.includes(id) && (
                      <small>{t("Unscored")}</small>
                    )}
                    <ChevronDown size={18} />
                  </button>
                  {expanded === id && (
                    <QuestionView
                      q={q}
                      answer={result.answers[id] || []}
                      change={() => {}}
                      feedback
                    />
                  )}
                </div>
              );
            })}
            {reviewFilter === "wrong" && result.ids.every(isCorrect) && (
              <p>{t("No matching results.")}</p>
            )}
          </section>
        </>
      ) : (
        <div className="practice-setup-grid">
          <div className="card setup practice-setup">
            <div className="metric-icon amber">
              <Timer size={23} />
            </div>
            <h2 className="mt-4">{t("Full-length CLF-C02 exam")}</h2>
            <p>
              {t("65 questions · 90 minutes · No feedback until submission")}
            </p>
            <div className="exam-format-grid">
              <div>
                <ClipboardList size={20} />
                <strong>65</strong>
                <small>{t("Questions")}</small>
              </div>
              <div>
                <Clock size={20} />
                <strong>90 min</strong>
                <small>{t("Time limit")}</small>
              </div>
              <div>
                <CheckCircle2 size={20} />
                <strong>{simulate ? 50 : 65}</strong>
                <small>{t("Questions to score")}</small>
              </div>
            </div>
            <label className="option">
              <input
                type="checkbox"
                checked={simulate}
                onChange={(e) => setSimulate(e.target.checked)}
              />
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
              {t("Begin mock exam")} <ArrowRight size={17} />
            </button>
          </div>
          <aside className="card session-preview">
            <h3>{t("Exam domains")}</h3>
            <div className="mastery-track">
              {domains.map((d, i) => (
                <div
                  key={d.id}
                  style={{
                    flex: d.weight,
                    background: ["#d49536", "#249b80", "#6683df", "#a07bd3"][i],
                  }}
                />
              ))}
            </div>
            {domains.map((d, i) => (
              <div className="exam-domain-weight" key={d.id}>
                <i
                  className="legend-dot"
                  style={{
                    background: ["#d49536", "#249b80", "#6683df", "#a07bd3"][i],
                  }}
                />
                <span>{t(d.name)}</span>
                <strong>{d.weight}%</strong>
              </div>
            ))}
            <h3>{t("Exam history")}</h3>
            {p.exams.length ? (
              p.exams.map((x, i) => (
                <div className="list-row" key={i}>
                  {new Date(x.date).toLocaleDateString(
                    p.language === "pt" ? "pt-PT" : undefined,
                  )}
                  <strong>{x.score}%</strong>
                </div>
              ))
            ) : (
              <p>
                {t(
                  "Your exam results will appear here after your first mock exam.",
                )}
              </p>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
