import {pairedQuestions} from '../utils/scenarios';
import {courseQuestions,courseUrl} from '../utils/course';
import {latestAnswers} from '../utils/readiness';
import { useTranslation } from "../hooks/progress";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  ClipboardList,
  RotateCcw,
  Target,
} from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Heading from "../components/learning/Heading";
import QuestionView from "../components/questions/QuestionView";
import { pct, title, useProgress } from "../hooks/progress";
import {
  Attempt,
  comparisons,
  concepts,
  correct,
  domains,
  mastery,
  Question,
  questions,
  select,
} from "../utils/data";
const courseSession=[...courseQuestions,...pairedQuestions];
export default function Practice({
  smart = false,
  mode = "",
}: {
  smart?: boolean;
  mode?: string;
}) {
  const t = useTranslation();
  const { p, set } = useProgress();
  const [params] = useSearchParams();
  const [domain, setDomain] = useState(params.get("domain") || "all"),
    [difficulty, setDifficulty] = useState("all"),
    [kind, setKind] = useState("all"),
    [filter, setFilter] = useState(mode || (params.get("filter")==="new" ? "new" : "all")),
    [concept, setConcept] = useState(params.get("concept") || "all"),
    [size, setSize] = useState(10),
    [session, setSession] = useState<Question[]>([]),
    [index, setIndex] = useState(0),
    [answer, setAnswer] = useState<string[]>([]),
    [feedback, setFeedback] = useState(false),
    [done, setDone] = useState(false),
    [history, setHistory] = useState<Attempt[]>([]),
    [started, setStarted] = useState(""),
    [groupBy, setGroupBy] = useState("concept");
  const latest = latestAnswers(p.attempts);
  const skipped = session.filter(q=>!history.some(a=>a.id===q.id));
  const pool = questions.filter(
    (q) =>
      (domain === "all" || q.domain === domain) &&
      (difficulty === "all" || q.difficulty === difficulty) &&
      (kind === "all" || (kind === "decision" ? q.id.startsWith("decision-") : q.type === kind)) &&
      (concept === "all" || q.conceptId === concept) &&
      (filter === "all" ||
        (filter === "new" && !latest.has(q.id)) ||
        (filter === "wrong" &&
          latest.get(q.id)?.correct === false) ||
        (filter === "bookmarks" && p.bookmarks.includes(q.id))),
  );
  const weakConcepts =
    !session.length && (smart || mode === "wrong")
      ? concepts.filter((c) => mastery(c.id, p.attempts) === "Needs Review")
      : [];
  const wrongQuestions =
    !session.length && mode === "wrong"
      ? questions.filter((q) =>
          latest.get(q.id)?.correct === false,
        )
      : [];
  function start(override?: Question[]) {
    setSession(select(override || pool, override?.length ?? size, p.attempts, smart));
    setIndex(0);
    setAnswer([]);
    setFeedback(false);
    setDone(false);
    setHistory([]);
    setStarted(String(Date.now()));
    window.scrollTo(0, 0);
  }
  function record() {
    const q = session[index];
    const attempt = {
      id: q.id,
      correct: correct(q, answer),
      selected: answer,
      date: Date.now(),
      session: started,
      fresh: !latest.has(q.id),
    };
    set((x) => ({ ...x, attempts: [...x.attempts, attempt] }));
    setHistory((h) => [...h, attempt]);
    setFeedback(true);
  }
  function next() {
    if (index + 1 === session.length) setDone(true);
    else setIndex((i) => i + 1);
    setAnswer([]);
    setFeedback(false);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <Heading
        eyebrow={t("TEST YOUR KNOWLEDGE")}
        title={
          smart
            ? t("Smart Practice")
            : mode === "wrong"
              ? t("Review Mistakes")
              : mode === "bookmarks"
                ? t("Bookmarks")
                : t("Practice")
        }
        description={
          smart
            ? t(
                "Adaptive sessions prioritize weak concepts and unfamiliar scenarios.",
              )
            : t(
                "Practice at your own pace with explanations and immediate feedback.",
              )
        }
      />
      {done ? (
        <div className="card session-result">
          <div className="result-icon">
            <CheckCircle2 size={30} />
          </div>
          <h2>{t("Session complete")}</h2>
          <div
            className="result-ring"
            style={{
              background: `conic-gradient(var(--chart-correct) ${pct(history)}%, var(--surface2) 0)`,
            }}
          >
            <div>
              <strong>{history.length ? `${pct(history)}%` : "—"}</strong>
              <small>{t("Session accuracy")}</small>
            </div>
          </div>
          <div className="result-breakdown">
            <div>
              <strong className="green">
                {history.filter((a) => a.correct).length}
              </strong>
              <small>{t("Correct")}</small>
            </div>
            <div>
              <strong className="danger">
                {history.filter((a) => !a.correct).length}
              </strong>
              <small>{t("Incorrect")}</small>
            </div>
            <div>
              <strong>{session.length - history.length}</strong>
              <small>{t("skipped")}</small>
            </div>
          </div>
          <div className="actions result-actions">
            {!!skipped.length && <button className="secondary" onClick={()=>start(skipped)}>{p.language==="pt"?"Responder às que saltaste":"Answer skipped questions"} ({skipped.length})</button>}
            {history.some((a) => !a.correct) && (
              <button
                className="secondary"
                onClick={() =>
                  start(
                    session.filter((q) =>
                      history.some((a) => a.id === q.id && !a.correct),
                    ),
                  )
                }
              >
                <RotateCcw size={16} /> {t("Retry missed questions")}
              </button>
            )}
            <button
              className="primary"
              onClick={() => {
                setSession([]);
                setDone(false);
              }}
            >
              {t("New session")} <ArrowRight size={17} />
            </button>
          </div>
        </div>
      ) : session.length ? (
        <>
          <div className="session-progress-heading">
            <span>
              {t("Question")} {index + 1} {t("of")} {session.length}
            </span>
            <span>
              {history.filter((a) => a.correct).length} {t("correct")}
            </span>
          </div>
          <div
            className="progress mb-5 session-progress"
            role="progressbar"
            aria-label={t("Session progress")}
            aria-valuenow={index + 1}
            aria-valuemax={session.length}
            aria-valuemin={0}
          >
            <div
              style={{ width: (100 * (index + 1)) / session.length + "%" }}
            />
          </div>
          <QuestionView
            key={session[index].id}
            q={session[index]}
            answer={answer}
            change={setAnswer}
            feedback={feedback}
          />
          <div className="actions question-actions">
            {!feedback && (
              <button className="secondary" onClick={next}>
                {t("Skip question")}
              </button>
            )}
            {!feedback ? (
              <button
                className="primary"
                disabled={answer.length !== session[index].requiredSelections}
                onClick={record}
              >
                {t("Confirm answer")}
              </button>
            ) : (
              <button className="primary" onClick={next}>
                {index + 1 === session.length
                  ? t("Finish session")
                  : t("Next question")}{" "}
                <ArrowRight size={17} />
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          {!mode && !smart && <section className="card readiness study-row">
            <div><small>CLF-C02 · {courseSession.length} {p.language==="pt"?"cenários":"scenarios"}</small>
            <h2>{p.language==="pt"?"Qual é a pista decisiva?":"Which clue matters?"}</h2>
            <a href={courseUrl} target="_blank" rel="noreferrer">{p.language==="pt"?"Ver a aula de Soleyman":"Watch the course by Soleyman"} ↗</a></div>
            <button className="secondary" onClick={()=>start(courseSession)}>{p.language==="pt"?"Treinar a aula":"Practice this course"} →</button>
          </section>}
          <div className="practice-setup-grid">
            <div className="card setup practice-setup">
              <h2>{t("Configure your session")}</h2>
              <div className="form-grid">
                <label>
                  {t("Questions")}
                  <select
                    value={size}
                    onChange={(e) => setSize(+e.target.value)}
                  >
                    {[10, 20, 30, 50].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("Domain")}
                  <select
                    aria-label={t("Domain")}
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                  >
                    <option value="all">{t("All domains")}</option>
                    {domains.map((d) => (
                      <option key={d.id} value={d.id}>
                        {t(d.name)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("Difficulty")}
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    {[
                      ["all", "All difficulties"],
                      ["easy", "Easy"],
                      ["medium", "Medium"],
                      ["hard", "Hard"],
                    ].map(([value, label]) => (
                      <option key={value} value={value}>
                        {t(label)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("Concept or service")}
                  <select
                    value={concept}
                    onChange={(e) => setConcept(e.target.value)}
                  >
                    <option value="all">{t("All concepts")}</option>
                    {concepts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {t(c.name)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("Question history")}
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    {[
                      ["all", "All questions"],
                      ["new", "Unseen questions"],
                      ["wrong", "Previous mistakes"],
                      ["bookmarks", "Saved questions"],
                    ].map(([value, label]) => (
                      <option key={value} value={value}>
                        {t(label)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("Question format")}
                  <select
                    value={kind}
                    onChange={(e) => setKind(e.target.value)}
                  >
                    {[
                      ["all", "All formats"],
                      ["decision", p.language==="pt"?"Decisões rápidas":"Quick decisions"],
                      ["single", "Single answer"],
                      ["multiple", "Multiple answers"],
                    ].map(([value, label]) => (
                      <option key={value} value={value}>
                        {t(label)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="session-availability" role="status">
                {pool.length} {t("matching questions available.")}
              </div>
              <button
                className="primary"
                disabled={!pool.length}
                onClick={() => start()}
              >
                {t("Start session")} <ArrowRight size={17} />
              </button>
            </div>
            <aside className="card session-preview">
              <div className="metric-icon amber">
                <ClipboardList size={23} />
              </div>
              <h3>{t("Session preview")}</h3>
              <div className="preview-count">
                <strong>{Math.min(size, pool.length)}</strong>
                <span>{t("Questions in this session")}</span>
              </div>
              <div className="preview-feature">
                <Target size={19} />
                <div>
                  <strong>{t("Immediate feedback")}</strong>
                  <p>
                    {t(
                      "Understand each answer with explanations and related lessons.",
                    )}
                  </p>
                </div>
              </div>
              <div className="preview-feature">
                <Brain size={19} />
                <div>
                  <strong>
                    {t(smart ? "Adaptive selection" : "Practice at your pace")}
                  </strong>
                  <p>
                    {t(
                      smart
                        ? "Focus on unfamiliar questions and concepts you need to review."
                        : "Skip questions and review concepts whenever you need.",
                    )}
                  </p>
                </div>
              </div>
              {!pool.length && (
                <p className="danger">
                  {t("Change the filters to start a session.")}
                </p>
              )}
            </aside>
          </div>
          {mode === "bookmarks" && (
            <div className="card mt-5">
              <h3>{t("Saved questions")}</h3>
              {!p.bookmarks.length && (
                <div className="empty">
                  <ClipboardList size={26} />
                  <p>
                    {t(
                      "Bookmark questions during practice to review them later.",
                    )}
                  </p>
                  <Link className="secondary mt-4" to="/practice">
                    {t("Start practice")}
                  </Link>
                </div>
              )}
              {questions
                .filter((q) => p.bookmarks.includes(q.id))
                .map((q) => (
                  <div key={q.id} className="list-row">
                    <span>{t(q.question)}</span>
                    <button className="secondary" onClick={() => start([q])}>
                      {t("Practice")}
                    </button>
                  </div>
                ))}
            </div>
          )}
          {mode === "wrong" && (
            <div className="card mt-5">
              <div className="section-title">
                <h3>{t("Previous mistakes")}</h3>
                <select
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value)}
                >
                  {["concept", "domain", "difficulty", "service"].map((g) => (
                    <option key={g} value={g}>
                      {t(g)}
                    </option>
                  ))}
                </select>
              </div>
              {!wrongQuestions.length && (
                <div className="empty">
                  <CheckCircle2 size={26} />
                  <p>
                    {t(
                      "Your missed questions will appear here after practice.",
                    )}
                  </p>
                  <Link className="secondary mt-4" to="/practice">
                    {t("Start practice")}
                  </Link>
                </div>
              )}
              {Object.entries(
                wrongQuestions.reduce<Record<string, Question[]>>(
                  (groups, q) => {
                    const label =
                      groupBy === "domain"
                        ? title(q.domain)
                        : groupBy === "difficulty"
                          ? q.difficulty
                          : groupBy === "service"
                            ? q.services[0] || "Cloud concepts"
                            : concepts.find((c) => c.id === q.conceptId)
                                ?.name || q.conceptId;
                    (groups[label] ||= []).push(q);
                    return groups;
                  },
                  {},
                ),
              ).map(([label, qs]) => (
                <details key={label} className="mb-3">
                  <summary>
                    {t(label)} ({qs.length})
                  </summary>
                  {qs.map((q) => (
                    <div key={q.id} className="list-row">
                      <span>{t(q.question)}</span>
                      <button className="secondary" onClick={() => start([q])}>
                        {t("Retry")}
                      </button>
                    </div>
                  ))}
                </details>
              ))}
            </div>
          )}
          {(smart || mode === "wrong") && (
            <div className="card mt-5">
              <h3>{t("Concepts to review")}</h3>
              {!weakConcepts.length && (
                <p>
                  {t(
                    "No concepts need review yet. Continue practicing to identify areas to improve.",
                  )}
                </p>
              )}
              {weakConcepts.map((c) => (
                <div key={c.id} className="list-row">
                  <span>{t(c.name)}</span>
                  <Link to={"/learn?id=" + c.id}>{t("Review")}</Link>
                  {comparisons
                    .filter((x) => x.items.includes(c.id))
                    .slice(0, 1)
                    .map((x) => (
                      <Link key={x.id} to={"/compare?id=" + x.id}>
                        {t("Compare")}
                      </Link>
                    ))}
                  <button
                    className="secondary"
                    onClick={() => {
                      setConcept(c.id);
                      const unseen = questions.filter(
                        (q) =>
                          q.conceptId === c.id &&
                          !latest.has(q.id),
                      );
                      setFilter(unseen.length ? "new" : "all");
                      start(
                        unseen.length
                          ? unseen
                          : questions.filter((q) => q.conceptId === c.id),
                      );
                    }}
                  >
                    {t("Practice similar questions")}
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
