import { useTranslation } from "../hooks/progress";
import { ArrowRight } from "lucide-react";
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
  const [domain, setDomain] = useState("all"),
    [difficulty, setDifficulty] = useState("all"),
    [kind, setKind] = useState("all"),
    [filter, setFilter] = useState(mode || "all"),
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
  const pool = questions.filter(
    (q) =>
      (domain === "all" || q.domain === domain) &&
      (difficulty === "all" || q.difficulty === difficulty) &&
      (kind === "all" || q.type === kind) &&
      (concept === "all" || q.conceptId === concept) &&
      (filter === "all" ||
        (filter === "new" && !p.attempts.some((a) => a.id === q.id)) ||
        (filter === "wrong" &&
          p.attempts.some((a) => a.id === q.id && !a.correct)) ||
        (filter === "bookmarks" && p.bookmarks.includes(q.id))),
  );
  function start(override?: Question[]) {
    setSession(select(override || pool, size, p.attempts, smart));
    setIndex(0);
    setAnswer([]);
    setFeedback(false);
    setDone(false);
    setHistory([]);
    setStarted(String(Date.now()));
  }
  function record() {
    const q = session[index];
    const attempt = {
      id: q.id,
      correct: correct(q, answer),
      selected: answer,
      date: Date.now(),
      session: started,
      fresh: !p.attempts.some((a) => a.id === q.id),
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
        <div className="card">
          <h2>{t("Session complete")}</h2>
          <div className="large-score">{pct(history)}%</div>
          <p>
            {history.filter((a) => a.correct).length} {t("correct ·")}{" "}
            {history.length} {t("answered ·")} {session.length - history.length}{" "}
            {t("skipped")}
          </p>
          <button
            className="primary"
            onClick={() => {
              setSession([]);
              setDone(false);
            }}
          >
            {t("New session")}
          </button>
        </div>
      ) : session.length ? (
        <>
          <div className="section-title">
            <span>
              {t("Question")} {index + 1} {t("of")} {session.length}
            </span>
            <span>
              {history.filter((a) => a.correct).length} {t("correct")}
            </span>
          </div>
          <div className="progress mb-5">
            <div
              style={{ width: (100 * (index + 1)) / session.length + "%" }}
            />
          </div>
          <QuestionView
            q={session[index]}
            answer={answer}
            change={setAnswer}
            feedback={feedback}
          />
          <div className="actions">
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
          <div className="card setup">
            <h2>{t("Configure your session")}</h2>
            <div className="form-grid">
              <label>
                {t("Questions")}
                <select value={size} onChange={(e) => setSize(+e.target.value)}>
                  {[10, 20, 30, 50].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                {t("Domain")}
                <select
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
                  {["all", "easy", "medium", "hard"].map((x) => (
                    <option key={x} value={x}>
                      {t(x)}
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
                      {c.name}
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
                  {["all", "new", "wrong", "bookmarks"].map((x) => (
                    <option key={x} value={x}>
                      {t(x)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("Question format")}
                <select value={kind} onChange={(e) => setKind(e.target.value)}>
                  {["all", "single", "multiple"].map((x) => (
                    <option key={x} value={x}>
                      {t(x)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p>
              {pool.length} {t("matching questions available.")}
            </p>
            <button
              className="primary"
              disabled={!pool.length}
              onClick={() => start()}
            >
              {t("Start session")} <ArrowRight size={17} />
            </button>
          </div>
          {mode === "bookmarks" && (
            <div className="card mt-5">
              <h3>{t("Saved questions")}</h3>
              {questions
                .filter((q) => p.bookmarks.includes(q.id))
                .map((q) => (
                  <div key={q.id} className="list-row">
                    <span>{q.question}</span>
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
              {Object.entries(
                questions
                  .filter((q) =>
                    p.attempts.some((a) => a.id === q.id && !a.correct),
                  )
                  .reduce<Record<string, Question[]>>((groups, q) => {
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
                  }, {}),
              ).map(([label, qs]) => (
                <details key={label} className="mb-3">
                  <summary>
                    {t(label)} ({qs.length})
                  </summary>
                  {qs.map((q) => (
                    <div key={q.id} className="list-row">
                      <span>{q.question}</span>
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
              {concepts
                .filter((c) => mastery(c.id, p.attempts) === "Needs Review")
                .map((c) => (
                  <div key={c.id} className="list-row">
                    <span>{c.name}</span>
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
                        setFilter("new");
                        const unseen = questions.filter(
                          (q) =>
                            q.conceptId === c.id &&
                            !p.attempts.some((a) => a.id === q.id),
                        );
                        if (unseen.length) start(unseen);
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
