import { useTranslation } from "../hooks/progress";
import type React from "react";
import {
  Activity,
  ArrowRight,
  Boxes,
  Brain,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Cloud,
  Flame,
  Network,
  Target,
  Timer,
} from "lucide-react";
import { Link } from "react-router-dom";
import { lazy, Suspense } from "react";
const ProgressChart = lazy(
  () => import("../components/learning/ProgressChart"),
);
import Heading from "../components/learning/Heading";
import { pct, useProgress } from "../hooks/progress";
import { concepts, domains, mastery, questions } from "../utils/data";
export default function Dashboard({ stats = false }: { stats?: boolean }) {
  const t = useTranslation();
  const { p } = useProgress();
  const unique = new Set(p.attempts.map((a) => a.id)).size;
  const activityDays = new Set(
    p.attempts.map((a) => new Date(a.date).toDateString()),
  );
  const day = new Date();
  if (!activityDays.has(day.toDateString())) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (activityDays.has(day.toDateString())) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  const results = domains.map((d, i) => ({
    name: t(["Cloud", "Security", "Technology", "Billing"][i]),
    attempts: p.attempts.filter(
      (a) => questions.find((q) => q.id === a.id)?.domain === d.id,
    ).length,
    score: pct(
      p.attempts.filter(
        (a) => questions.find((q) => q.id === a.id)?.domain === d.id,
      ),
    ),
    weight: d.weight,
  }));
  const weak = concepts.filter(
    (c) => mastery(c.id, p.attempts) === "Needs Review",
  );
  return (
    <>
      <Heading
        eyebrow={t("YOUR LEARNING WORKSPACE")}
        title={stats ? t("Learning statistics") : t("Welcome back, learner")}
        description={t("Build cloud confidence, one concept at a time.")}
      />
      {!stats && (
        <section className="hero">
          <div>
            <div className="eyebrow">AWS CLOUD PRACTITIONER · CLF-C02</div>
            <h2>{t("Make the cloud second nature.")}</h2>
            <p>
              {t(
                "Explore the fundamentals, understand real architectures and build confidence for your certification.",
              )}
            </p>
            <div className="hero-actions">
              <Link className="primary" to="/learn">
                {t("Explore lessons")} <ArrowRight size={17} />
              </Link>
              <Link className="secondary" to="/practice">
                {t("Start practice")}
              </Link>
            </div>
          </div>
          <div className="hero-progress">
            <div
              className="study-ring"
              style={
                {
                  "--completion":
                    Math.round((p.lessons.length / concepts.length) * 100) +
                    "%",
                } as React.CSSProperties
              }
            >
              <div className="study-ring-inner">
                <strong>
                  {Math.round((p.lessons.length / concepts.length) * 100)}%
                </strong>
                <small>{t("Completed")}</small>
              </div>
            </div>
            <p>
              <strong>
                {p.lessons.length} {t("of")} {concepts.length}
              </strong>
              <br />
              {t("Lessons completed")}
            </p>
          </div>
        </section>
      )}
      <div className="stats-grid">
        {[
          [
            t("Question bank"),
            questions.length,
            t("Original practice questions"),
            ClipboardList,
          ],
          [
            t("Questions answered"),
            unique,
            Math.round((unique / questions.length) * 100) +
              t("% of question bank"),
            Target,
          ],
          [
            t("Overall accuracy"),
            p.attempts.length ? pct(p.attempts) + "%" : "—",
            t("Across all attempts"),
            CheckCircle2,
          ],
          [
            t("Study streak"),
            streak + t(" days"),
            t("Consecutive active days"),
            Flame,
          ],
        ].map(([label, value, sub, Icon]) => {
          const I = Icon as typeof Target;
          return (
            <div className="card stat" key={String(label)}>
              <div className="stat-top">
                <span>{String(label)}</span>
                <I size={18} />
              </div>
              <strong>{String(value)}</strong>
              <small>{String(sub)}</small>
            </div>
          );
        })}
      </div>
      <div className="section-title">
        <h2>{t("Exam domains")}</h2>
        <Link to="/learn">
          {t("Explore curriculum")} <ChevronRight size={16} />
        </Link>
      </div>
      <div className="domain-grid">
        {domains.map((d, i) => (
          <Link className="card domain" to={"/learn?domain=" + d.id} key={d.id}>
            <div className={"domain-icon d" + i}>
              {[<Cloud />, <CheckCircle2 />, <Boxes />, <Activity />][i]}
            </div>
            <span className="badge">
              {d.weight}
              {t("% of exam")}
            </span>
            <h3>{t(d.name)}</h3>
            <div className="progress">
              <div style={{ width: results[i].score + "%" }} />
            </div>
            <small>
              {results[i].attempts
                ? results[i].score + t("% accuracy")
                : t("Not started")}
            </small>
          </Link>
        ))}
      </div>
      <div className="section-title">
        <h2>{t("Your progress")}</h2>
        {!stats && (
          <Link to="/statistics">
            {t("View statistics")} <ChevronRight size={16} />
          </Link>
        )}
      </div>
      <div className="two-col">
        <div className="card chart">
          <h3>{t("Accuracy by domain")}</h3>
          {p.attempts.length ? (
            <Suspense fallback={<div className="chart-placeholder" />}>
              <ProgressChart data={results} />
            </Suspense>
          ) : (
            <div className="empty">
              <Target size={30} />
              <p>
                {t(
                  "Complete a practice session to see your domain accuracy here.",
                )}
              </p>
              <Link className="secondary mt-4" to="/practice">
                {t("Start practice")}
              </Link>
            </div>
          )}
        </div>
        <div className="card">
          <h3>{t("Recommended next steps")}</h3>
          <p>
            {weak.length
              ? weak.length + t(" concepts need review.")
              : t("Start a practice session to discover your strengths.")}
          </p>
          <Link className="list-row" to="/smart">
            <Brain /> {t("Smart Practice")} <ChevronRight />
          </Link>
          <Link className="list-row" to="/architecture">
            <Network /> {t("Explore architecture")} <ChevronRight />
          </Link>
          <Link className="list-row" to="/exams">
            <Timer /> {t("Take a mock exam")} <ChevronRight />
          </Link>
        </div>
      </div>
      {stats && (
        <div className="card mt-5">
          <h3>{t("Exam history")}</h3>
          {p.exams.length ? (
            <Suspense fallback={<div className="chart-placeholder" />}>
              <ProgressChart
                data={p.exams.map((x, i) => ({
                  name: String(i + 1),
                  score: x.score,
                }))}
                history
              />
            </Suspense>
          ) : (
            <p>
              {t(
                "Your exam results will appear here after your first mock exam.",
              )}
            </p>
          )}
          <p>
            {t("Fresh accuracy")} {pct(p.attempts.filter((a) => a.fresh))}
            {t("% · Repeated accuracy")}{" "}
            {pct(p.attempts.filter((a) => !a.fresh))}
            {t("% · Lessons completed")} {p.lessons.length}{" "}
            {t("· Mastered concepts")}{" "}
            {
              concepts.filter((c) => mastery(c.id, p.attempts) === "Mastered")
                .length
            }
          </p>
          {concepts.map((c) => (
            <div className="list-row" key={c.id}>
              {c.name}
              <span>{t(mastery(c.id, p.attempts))}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
