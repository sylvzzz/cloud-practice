import Decision from './Decision';
import {courseQuestions} from '../../utils/course';
import { useTranslation } from "../../hooks/progress";
import {
  ArrowRight,
  BookOpen,
  Check,
  CircleHelp,
  Code2,
  ExternalLink,
  Lightbulb,
  Target,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import details from "../../data/learning-details.json";
import {
  concepts,
  domains,
  services,
  comparisons,
  type Concept,
} from "../../utils/data";
import { useProgress } from "../../hooks/progress";
import Diagram from "../diagrams/Diagram";
import Special from "../diagrams/Special";

type LessonDetail = {
  how: string;
  example: string;
  pitfall: string;
  exam: string;
  reference: string;
  flow?: string[];
};
export const lessonDetails: Record<string, LessonDetail> = details;

export default function Lesson({
  concept,
  service,
}: {
  concept: Concept;
  service?: (typeof services)[number];
}) {
  const t = useTranslation();
  const { p, set } = useProgress();
  const scenario = courseQuestions.find(q=>q.conceptId===concept.id);
  const detail = lessonDetails[concept.id];
  const completed = p.lessons.includes(concept.id);
  const domain = domains.find((d) => d.id === concept.domain);
  const domainTopics = concepts.filter((c) => c.domain === concept.domain);
  const domainCompleted = domainTopics.filter((c) =>
    p.lessons.includes(c.id),
  ).length;
  const nextLesson =
    domainTopics
      .slice(domainTopics.indexOf(concept) + 1)
      .find((c) => !p.lessons.includes(c.id)) ??
    concepts.find((c) => c.id !== concept.id && !p.lessons.includes(c.id));
  const relatedComparisons = comparisons.filter((c) =>
    c.items.includes(concept.id),
  );
  const relatedServices = (service?.related ?? [])
    .map((id) => services.find((s) => s.id === id))
    .filter((s) => s !== undefined);
  const alternatives = relatedComparisons
    .flatMap((c) => c.items)
    .filter((id) => id !== concept.id);
  const related = [
    ...new Set([...alternatives, ...relatedServices.map((s) => s.id)]),
  ].slice(0, 6);
  return (
    <article className="lesson-detail">
      <div className="lesson-header">
        <div className="lesson-meta">
          <span className="badge">{domain && t(domain.name)}</span>
          {service && <span className="badge">{t(service.category)}</span>}
          {completed && <span className="badge green">{t("Completed")}</span>}
        </div>
        <h1>{t(concept.name)}</h1>
        <p className="lead">{t(concept.summary)}.</p>
        <div className="lesson-actions">
          <Link className="primary" to={"/practice?concept=" + concept.id}>
            {t("Practice this topic")} <ArrowRight size={17} />
          </Link>
          <button
            className={"secondary " + (completed ? "completed" : "")}
            aria-pressed={completed}
            onClick={() =>
              set((x) => ({
                ...x,
                lessons: completed
                  ? x.lessons.filter((id) => id !== concept.id)
                  : [...new Set([...x.lessons, concept.id])],
              }))
            }
          >
            <Check size={18} />{" "}
            {completed ? t("Completed") : t("Mark complete")}
          </button>
        </div>
      </div>
      <div className="lesson-coverage">
        <span>
          {t("Lesson progress")}{" "}
          <strong>
            {domainCompleted}/{domainTopics.length}
          </strong>
        </span>
        <div className="progress">
          <div
            style={{
              width: `${(domainCompleted / domainTopics.length) * 100}%`,
            }}
          />
        </div>
      </div>
      <Diagram key={concept.id} flow={concept.flow} name={concept.name} />
      <Special key={concept.id} name={concept.name} />
      <section className="card lesson-section">
        <h2>
          <BookOpen size={22} /> {t("What it is and how it works")}
        </h2>
        <p>{t(detail.how)}</p>
      </section>
      <div className="lesson-grid">
        <section className="card lesson-section">
          <h2>
            <Code2 size={22} /> {t("Real-world example")}
          </h2>
          <p>{t(detail.example)}</p>
          {scenario && <div className="case-study">
            <strong>{p.language==="pt"?"Cenário da aula":"Course scenario"}</strong>
            <p>{t(scenario.question)}</p>
            <details><summary>{p.language==="pt"?"Comparar alternativas":"Compare alternatives"}</summary>
            {scenario.options.map(o=><p key={o.id}><strong>{t(o.text)}</strong> · {t(o.explanation)}</p>)}</details>
          </div>}
        </section>
        <section className="card lesson-section">
          <h2>
            <CircleHelp size={22} /> {t("Common confusion")}
          </h2>
          <p>{t(detail.pitfall)}</p>
        </section>
      </div>
      <Decision key={concept.id} id={concept.id} />
      <section className="card lesson-section exam-focus">
        <h2>
          <Target size={23} /> {t("How to recognize it on the exam")}
        </h2>
        <p>{t(detail.exam)}</p>
        <div className="lesson-actions">
          <Link className="secondary" to={"/practice?concept=" + concept.id}>
            {t("Try practice questions")} <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      {service && (
        <div className="lesson-grid">
          <section className="card lesson-section">
            <h2>
              <Wallet size={22} /> {t("What drives cost")}
            </h2>
            <p>
              {t(service.pricing)}
              {t(
                ". Check the official pricing documentation for current rates, dimensions and eligibility.",
              )}
            </p>
          </section>
          <section className="card lesson-section">
            <h2>
              <Lightbulb size={22} /> {t("Remember this use case")}
            </h2>
            <p>{t(concept.example)}.</p>
          </section>
        </div>
      )}
      {service?.gcp && (
        <details className="card lesson-section">
          <summary>{t("Approximate Google Cloud equivalent")}</summary>
          <p>
            {t(service.gcp)}
            {t(
              ". This is a conceptual comparison; capabilities and pricing differ. Consult each provider's current documentation.",
            )}
          </p>
        </details>
      )}
      {(related.length > 0 || relatedComparisons.length > 0) && (
        <section className="card lesson-section">
          <h2>{t("Compare and explore")}</h2>
          {relatedComparisons.length > 0 && (
            <div className="lesson-related">
              {relatedComparisons.map((c) => (
                <Link key={c.id} to={"/compare?id=" + c.id}>
                  {t(c.name)}
                  <ArrowRight size={16} />
                </Link>
              ))}
            </div>
          )}
          {related.length > 0 && (
            <div className="lesson-related">
              {related.map((id) => (
                <Link key={id} to={"/learn?id=" + id}>
                  {t(concepts.find((c) => c.id === id)?.name ?? "")}
                  <ArrowRight size={16} />
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
      <section className="card lesson-section">
        <h2>{t("Official references")}</h2>
        <div className="lesson-actions">
          <a
            className="secondary"
            href={detail.reference}
            target="_blank"
            rel="noreferrer"
          >
            {t("AWS documentation")} <ExternalLink size={16} />
          </a>
          <a
            className="secondary"
            href="https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html"
            target="_blank"
            rel="noreferrer"
          >
            {t("CLF-C02 exam guide")} <ExternalLink size={16} />
          </a>
        </div>
      </section>
      <div className="card lesson-next">
        <div>
          <h3>
            {nextLesson ? t("Next lesson") : t("Check your exam readiness")}
          </h3>
          <p>
            {t(
              nextLesson?.name ||
                "Put your knowledge to the test in a timed simulation.",
            )}
          </p>
        </div>
        <button
          className="secondary"
          aria-pressed={completed}
          onClick={() =>
            set((x) => ({
              ...x,
              lessons: completed
                ? x.lessons.filter((id) => id !== concept.id)
                : [...new Set([...x.lessons, concept.id])],
            }))
          }
        >
          <Check size={17} />{" "}
          {completed ? t("Lesson complete") : t("Mark lesson complete")}
        </button>
        <Link
          className="primary"
          to={nextLesson ? `/learn?id=${nextLesson.id}` : "/exams"}
        >
          {nextLesson ? t("Continue learning") : t("Take a mock exam")}{" "}
          <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}
