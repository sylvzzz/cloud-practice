import Readiness from '../components/learning/Readiness';
import { useTranslation, pct, useProgress } from "../hooks/progress";
import { matchesSearch } from "../utils/language";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Cloud,
  Flame,
  GraduationCap,
  Layers,
  ShieldCheck,
  Target,
  Timer,
  Wallet,
  Boxes,
} from "lucide-react";
import { Link } from "react-router-dom";
import { lazy, Suspense, useState } from "react";
import {
  concepts,
  domains,
  flashcards,
  mastery,
  questions,
} from "../utils/data";

const ProgressChart = lazy(
  () => import("../components/learning/ProgressChart"),
);
const domainIcons = [Cloud, ShieldCheck, Boxes, Wallet];
const domainColors = ["#d49536", "#249b80", "#6683df", "#a07bd3"];
const questionById = new Map(questions.map((q) => [q.id, q]));
const masteryStates = [
  "Mastered",
  "Improving",
  "Learning",
  "Needs Review",
  "Not Started",
];

export default function Dashboard({ stats = false }: { stats?: boolean }) {
  const t = useTranslation();
  const { p } = useProgress();
  const [period, setPeriod] = useState(14);
  const [masteryFilter, setMasteryFilter] = useState("all");
  const [search, setSearch] = useState("");
  const countText = (count: number, singular: string, plural: string) =>
    `${count} ${t(count === 1 ? singular : plural)}`;
  const locale = p.language === "pt" ? "pt-PT" : "en-GB";
  const answeredAttempts = p.attempts.filter(
    (a) => a.selected.length === questionById.get(a.id)?.requiredSelections,
  );
  const answered = new Set(answeredAttempts.map((a) => a.id));
  const completed = new Set(p.lessons);
  const coverage = Math.round((completed.size / concepts.length) * 100);
  const states = concepts.map((c) => ({
    ...c,
    state: mastery(c.id, p.attempts),
  }));
  const visibleStates = states.filter(
    (c) =>
      (masteryFilter === "all" || c.state === masteryFilter) &&
      matchesSearch(p.language, c.name, search),
  );
  const weak = states.filter((c) => c.state === "Needs Review");
  const mastered = states.filter((c) => c.state === "Mastered").length;
  const due = flashcards.filter(
    (f) => (p.flash[f.id] || 0) <= Date.now(),
  ).length;
  const lastExam = p.exams.at(-1);
  const today = new Date();
  const activityByDay = new Map<
    string,
    { correct: number; incorrect: number }
  >();
  for (const attempt of answeredAttempts) {
    const key = new Date(attempt.date).toDateString();
    const counts = activityByDay.get(key) || { correct: 0, incorrect: 0 };
    counts[attempt.correct ? "correct" : "incorrect"]++;
    activityByDay.set(key, counts);
  }
  const day = new Date(today);
  if (!activityByDay.has(day.toDateString())) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (activityByDay.has(day.toDateString())) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  const activity = Array.from({ length: period }, (_, i) => {
    const date = new Date(today);
    date.setDate(date.getDate() - period + 1 + i);
    return {
      name: date.toLocaleDateString(locale, { day: "numeric", month: "short" }),
      ...(activityByDay.get(date.toDateString()) || {
        correct: 0,
        incorrect: 0,
      }),
    };
  });
  const activityTotal = activity.reduce(
    (sum, d) => sum + d.correct + d.incorrect,
    0,
  );
  const results = domains.map((d, i) => {
    const attempts = p.attempts.filter(
      (a) => questionById.get(a.id)?.domain === d.id,
    );
    const topics = concepts.filter((c) => c.domain === d.id);
    const lessons = topics.filter((c) => completed.has(c.id)).length;
    return {
      ...d,
      color: domainColors[i],
      attempts: attempts.length,
      score: pct(attempts),
      lessons,
      total: topics.length,
    };
  });
  const nextLesson = concepts.find((c) => !completed.has(c.id));
  const nextStep = p.exam
    ? {
        title: t("Resume your mock exam"),
        detail: t("Your timed session is still in progress."),
        link: "/exams",
        action: t("Resume exam"),
        icon: Timer,
      }
    : weak.length
      ? {
          title: t("Strengthen your weak areas"),
          detail: countText(
            weak.length,
            "concept needs review.",
            "concepts need review.",
          ),
          link: "/smart",
          action: t("Smart Practice"),
          icon: Brain,
        }
      : !p.attempts.length && nextLesson && !completed.size
        ? {
            title: t("Start with the fundamentals"),
            detail: t(nextLesson.name),
            link: `/learn?id=${nextLesson.id}`,
            action: t("Start learning"),
            icon: BookOpen,
          }
        : !p.attempts.length
          ? {
              title: t("Test what you have learned"),
              detail: t(
                "Get feedback on each answer and discover your strengths.",
              ),
              link: "/practice",
              action: t("Start practice"),
              icon: Target,
            }
          : nextLesson
            ? {
                title: t("Continue your learning path"),
                detail: t(nextLesson.name),
                link: `/learn?id=${nextLesson.id}`,
                action: t("Continue learning"),
                icon: BookOpen,
              }
            : {
                title: t("Check your exam readiness"),
                detail: t(
                  "Put your knowledge to the test in a timed simulation.",
                ),
                link: "/exams",
                action: t("Take a mock exam"),
                icon: Timer,
              };
  const NextIcon = nextStep.icon;
  const metrics = [
    {
      label: t("Questions answered"),
      value: answered.size,
      detail: `${questions.length} ${t("in question bank")}`,
      icon: ClipboardList,
      color: "amber",
      progress: answered.size / questions.length,
    },
    {
      label: t("Overall accuracy"),
      value: p.attempts.length ? `${pct(p.attempts)}%` : "—",
      detail: countText(p.attempts.length, "attempt", "attempts"),
      icon: Target,
      color: "teal",
    },
    {
      label: t("Lessons completed"),
      value: completed.size,
      detail: `${concepts.length} ${t("lessons available")}`,
      icon: BookOpen,
      color: "blue",
      progress: completed.size / concepts.length,
    },
    {
      label: t("Study streak"),
      value: `${streak}`,
      unit: t(streak === 1 ? "day" : "days"),
      detail: t("Consecutive practice days"),
      icon: Flame,
      color: "violet",
    },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>{stats ? t("Learning statistics") : t("Study overview")}</h1>
          <p>
            {stats
              ? t("Track your knowledge, accuracy and exam performance.")
              : t("Your path to AWS Certified Cloud Practitioner.")}
          </p>
        </div>
        <div className="dashboard-date">
          {today.toLocaleDateString(locale, {
            day: "numeric",
            month: "long",
            weekday: "short",
          })}
        </div>
      </div>
      {!stats && (
        <section className="cert-hero">
          <div className="cert-hero-copy">
            <span className="cert-label">
              <GraduationCap size={17} />{" "}
              {t("AWS CERTIFIED CLOUD PRACTITIONER")}
            </span>
            <h2>{nextStep.title}</h2>
            <p>{nextStep.detail}</p>
            <div className="hero-actions">
              <Link className="primary" to={nextStep.link}>
                {nextStep.action} <ArrowRight size={17} />
              </Link>
              <Link
                className="hero-link"
                to={nextStep.link === "/practice" ? "/learn" : "/practice"}
              >
                {t(
                  nextStep.link === "/practice"
                    ? "Explore lessons"
                    : "Practice questions",
                )}{" "}
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>
          <div className="cert-hero-visual">
            <div className="cert-orbit orbit-outer" />
            <div className="cert-orbit orbit-inner" />
            <div className="cert-orbit-dot" />
            <div
              className="coverage-ring"
              role="img"
              aria-label={`${coverage}% ${t("Course coverage")}`}
              style={{
                background: `conic-gradient(#f7ba66 ${coverage}%, #ffffff15 0)`,
              }}
            >
              <div className="coverage-ring-center">
                <strong>{coverage}%</strong>
                <span>{t("Course coverage")}</span>
              </div>
            </div>
            <div className="cert-hero-caption">
              <span className="hero-indicator" /> {completed.size}/
              {concepts.length} {t("lessons")}
            </div>
          </div>
        </section>
      )}
      <Readiness />
      <div className="stats-grid dashboard-metrics">
        {metrics.map(
          ({ label, value, detail, icon: Icon, color, progress, unit }) => (
            <div className="card metric" key={label}>
              <div className="metric-top">
                <span className={`metric-icon ${color}`}>
                  <Icon size={19} />
                </span>
                <span>{label}</span>
              </div>
              <div className="metric-value">
                {value}
                {unit && <span>{unit}</span>}
              </div>
              <div className="metric-bottom">
                <small>{detail}</small>
                {progress !== undefined && (
                  <span className="metric-percent">
                    {Math.round(progress * 100)}%
                  </span>
                )}
              </div>
            </div>
          ),
        )}
      </div>
      {!stats && (
        <>
          <div className="section-title dashboard-section-title">
            <div>
              <h2>{t("Exam domains")}</h2>
              <p>{t("Follow the curriculum by exam weight.")}</p>
            </div>
            <Link to="/learn">
              {t("Explore curriculum")} <ChevronRight size={16} />
            </Link>
          </div>
          <div className="domain-grid dashboard-domains">
            {results.map((d, i) => {
              const Icon = domainIcons[i];
              const percent = Math.round((d.lessons / d.total) * 100);
              return (
                <Link
                  className="card domain domain-path"
                  to={`/learn?domain=${d.id}`}
                  key={d.id}
                >
                  <div className="domain-path-top">
                    <span className={`domain-icon d${i}`}>
                      <Icon size={22} />
                    </span>
                    <span className="domain-weight">
                      {d.weight}% {t("exam weight")}
                    </span>
                  </div>
                  <h3>{t(d.name)}</h3>
                  <div className="domain-progress-label">
                    <span>
                      {d.lessons}/{d.total} {t("lessons")}
                    </span>
                    <strong>{percent}%</strong>
                  </div>
                  <div
                    className="progress"
                    role="progressbar"
                    aria-label={t(d.name)}
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      style={{ width: `${percent}%`, background: d.color }}
                    />
                  </div>
                  <div className="domain-path-bottom">
                    <span>
                      {d.lessons === d.total
                        ? t("Completed")
                        : d.lessons
                          ? t("Continue learning")
                          : t("Start learning")}
                    </span>
                    <ArrowRight size={16} />
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
      <div className="section-title dashboard-section-title">
        <div>
          <h2>{t("Your progress")}</h2>
          <p>{t("See where you are improving and what needs attention.")}</p>
        </div>
        {!stats && (
          <Link to="/statistics">
            {t("View statistics")} <ChevronRight size={16} />
          </Link>
        )}
      </div>
      <div className="dashboard-analytics">
        <section className="card analytics-card activity-card">
          <div className="panel-heading">
            <div>
              <h3>{t("Practice activity")}</h3>
              <div className="analytics-value">
                {activityTotal}{" "}
                <span>{t(activityTotal === 1 ? "answer" : "answers")}</span>
              </div>
            </div>
            <div className="period-control" aria-label={t("Activity period")}>
              {[7, 14, 30].map((n) => (
                <button
                  key={n}
                  aria-pressed={period === n}
                  onClick={() => setPeriod(n)}
                >
                  {n}
                  {t("d")}
                </button>
              ))}
            </div>
          </div>
          <div className="chart-legend">
            <span>
              <i className="legend-dot correct" />
              {t("Correct")}
            </span>
            <span>
              <i className="legend-dot incorrect" />
              {t("Incorrect")}
            </span>
          </div>
          <Suspense fallback={<div className="chart-placeholder" />}>
            <ProgressChart activity={activity} />
          </Suspense>
          {!activityTotal && (
            <p className="chart-note">
              {t("Your daily activity will appear here as you practice.")}
            </p>
          )}
        </section>
        <section className="card analytics-card accuracy-card">
          <div className="panel-heading">
            <div>
              <h3>{t("Accuracy by domain")}</h3>
              <p>{t("Based on all your practice and exam attempts.")}</p>
            </div>
            <Target className="panel-icon" size={21} />
          </div>
          <div className="accuracy-list">
            {results.map((d) => (
              <Link
                key={d.id}
                className="accuracy-row"
                to={`/practice?domain=${d.id}`}
              >
                <div>
                  <span
                    className="legend-dot"
                    style={{ background: d.color }}
                  />
                  <strong>{t(d.name)}</strong>
                  <span>{d.attempts ? `${d.score}%` : "—"}</span>
                </div>
                <div className="accuracy-track">
                  <div style={{ width: `${d.score}%`, background: d.color }} />
                  <span className="accuracy-target" />
                </div>
                <small>{countText(d.attempts, "attempt", "attempts")}</small>
              </Link>
            ))}
          </div>
          <div className="target-note">
            <i />
            {t("85% practice goal")}
          </div>
        </section>
      </div>
      <div className="dashboard-analytics lower-analytics">
        <section className="card analytics-card">
          <div className="panel-heading">
            <div>
              <h3>{t("Concept mastery")}</h3>
              <p>
                {t("Mastery grows through varied questions across sessions.")}
              </p>
            </div>
            <Brain className="panel-icon" size={21} />
          </div>
          <div className="analytics-value">
            {mastered}
            <span>
              {" "}
              / {concepts.length} {t("mastered")}
            </span>
          </div>
          <div
            className="mastery-track"
            role="img"
            aria-label={masteryStates
              .map(
                (state) =>
                  `${t(state)}: ${states.filter((c) => c.state === state).length}`,
              )
              .join(", ")}
          >
            {masteryStates.map((state, i) => {
              const count = states.filter((c) => c.state === state).length;
              return (
                count > 0 && (
                  <div
                    key={state}
                    className={`mastery-segment m${i}`}
                    style={{ flex: count }}
                  />
                )
              );
            })}
          </div>
          <div className="mastery-legend">
            {masteryStates.map((state, i) => (
              <div key={state}>
                <span>
                  <i className={`legend-dot m${i}`} />
                  {t(state)}
                </span>
                <strong>
                  {states.filter((c) => c.state === state).length}
                </strong>
              </div>
            ))}
          </div>
        </section>
        <section className="card analytics-card">
          <div className="panel-heading">
            <div>
              <h3>{t("Exam preparation")}</h3>
              <p>{t("Use a timed mock exam to measure your preparation.")}</p>
            </div>
            <GraduationCap className="panel-icon" size={23} />
          </div>
          <div className="exam-target-summary">
            <div>
              <small>{t("Latest mock exam")}</small>
              <strong>{lastExam ? `${lastExam.score}%` : "—"}</strong>
            </div>
            <div>
              <small>{t("Practice goal")}</small>
              <strong>85%</strong>
            </div>
            <div>
              <small>{t("Exams completed")}</small>
              <strong>{p.exams.length}</strong>
            </div>
          </div>
          <div className="accuracy-track exam-target-track">
            <div style={{ width: `${lastExam?.score ?? 0}%` }} />
            <span className="accuracy-target" />
          </div>
          <p className="chart-note">{t("Official exam scores are scaled.")}</p>
          <Link className="secondary" to="/exams">
            {p.exam ? t("Resume exam") : t("Take a mock exam")}{" "}
            <ArrowRight size={16} />
          </Link>
        </section>
      </div>
      {!stats ? (
        <>
          <div className="section-title dashboard-section-title">
            <h2>{t("Keep learning")}</h2>
          </div>
          <div className="study-actions-grid">
            {[
              {
                icon: NextIcon,
                title: nextStep.action,
                copy: nextStep.detail,
                to: nextStep.link,
                color: "amber",
              },
              {
                icon: Layers,
                title: t("Flashcards"),
                copy: `${due} ${t("cards due")}`,
                to: "/flashcards",
                color: "violet",
              },
              {
                icon: CheckCircle2,
                title: t("Review Mistakes"),
                copy: countText(
                  weak.length,
                  "concept needs review.",
                  "concepts need review.",
                ),
                to: "/review",
                color: "teal",
              },
            ].map(({ icon: Icon, title, copy, to, color }) => (
              <Link className="card study-action" key={title} to={to}>
                <span className={`metric-icon ${color}`}>
                  <Icon size={20} />
                </span>
                <div>
                  <strong>{title}</strong>
                  <small>{copy}</small>
                </div>
                <ChevronRight size={18} />
              </Link>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="dashboard-analytics lower-analytics">
            <section className="card analytics-card">
              <h3>{t("Exam history")}</h3>
              {p.exams.length ? (
                <Suspense fallback={<div className="chart-placeholder" />}>
                  <ProgressChart
                    history={p.exams.map((e, i) => ({
                      name: `${i + 1}`,
                      score: e.score,
                    }))}
                  />
                </Suspense>
              ) : (
                <div className="empty">
                  <Timer size={27} />
                  <p>
                    {t(
                      "Your exam results will appear here after your first mock exam.",
                    )}
                  </p>
                  <Link className="secondary mt-4" to="/exams">
                    {t("Take a mock exam")}
                  </Link>
                </div>
              )}
            </section>
            <section className="card analytics-card">
              <h3>{t("Fresh vs repeated questions")}</h3>
              {[true, false].map((fresh) => {
                const attempts = p.attempts.filter((a) => a.fresh === fresh);
                return (
                  <div key={String(fresh)} className="comparison-stat">
                    <div>
                      <span>
                        {t(fresh ? "Fresh accuracy" : "Repeated accuracy")}
                      </span>
                      <strong>
                        {attempts.length ? `${pct(attempts)}%` : "—"}
                      </strong>
                    </div>
                    <div className="progress">
                      <div style={{ width: `${pct(attempts)}%` }} />
                    </div>
                    <small>
                      {countText(attempts.length, "attempt", "attempts")}
                    </small>
                  </div>
                );
              })}
            </section>
          </div>
          <section className="card analytics-card mastery-table">
            <div className="panel-heading">
              <h3>{t("Concept mastery")}</h3>
              <div className="filter-bar">
                <input
                  className="table-search"
                  aria-label={t("Search concepts")}
                  placeholder={t("Search concepts…")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  aria-label={t("Filter by mastery")}
                  value={masteryFilter}
                  onChange={(e) => setMasteryFilter(e.target.value)}
                >
                  <option value="all">{t("All concepts")}</option>
                  {masteryStates.map((state) => (
                    <option key={state} value={state}>
                      {t(state)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {visibleStates.map((c) => (
              <Link
                className="mastery-table-row"
                key={c.id}
                to={`/learn?id=${c.id}`}
              >
                <span>{t(c.name)}</span>
                <span className="mastery-status">
                  <i
                    className={`legend-dot m${masteryStates.indexOf(c.state)}`}
                  />
                  {t(c.state)}
                </span>
                <ChevronRight size={16} />
              </Link>
            ))}
            {!visibleStates.length && <p>{t("No matching results.")}</p>}
          </section>
        </>
      )}
    </div>
  );
}
