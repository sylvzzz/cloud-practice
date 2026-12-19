import { useTranslation } from "../hooks/progress";
import Lesson, { lessonDetails } from "../components/learning/Lesson";
import { ArrowRight, Cloud, GitCompare, Network, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Diagram from "../components/diagrams/Diagram";
import Special from "../components/diagrams/Special";
import Heading from "../components/learning/Heading";
import { useProgress } from "../hooks/progress";
import {
  architectures,
  comparisons,
  concepts,
  domains,
  services,
} from "../utils/data";
export default function Library({
  kind,
}: {
  kind: "learn" | "services" | "architecture" | "compare";
}) {
  const t = useTranslation();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState(params.get("domain") || "all"),
    [open, setOpen] = useState(params.get("id") || "");
  const { p } = useProgress();
  const [inspect, setInspect] = useState("");
  const list =
    kind === "services"
      ? services
      : kind === "learn"
        ? concepts
        : kind === "architecture"
          ? architectures
          : comparisons;
  const item = list.find((x) => x.id === open);
  const service = services.find((s) => s.id === open || s.id === inspect);
  const concept = concepts.find((c) => c.id === open);
  const compare = comparisons.find((c) => c.id === open);
  const architecture = architectures.find((a) => a.id === open);
  useEffect(() => {
    const id = params.get("id");
    setOpen(id || "");
    setInspect("");
    setFilter(params.get("domain") || "all");
  }, [params]);
  const filtered = list.filter(
    (x) =>
      (x.name.toLowerCase().includes(query.trim().toLowerCase()) ||
        ("summary" in x &&
          x.summary.toLowerCase().includes(query.trim().toLowerCase()))) &&
      (filter === "all" ||
        ("category" in x && x.category === filter) ||
        ("domain" in x && x.domain === filter)),
  );
  return (
    <>
      {!item && (
        <Heading
          eyebrow={t("LEARNING LIBRARY")}
          title={
            kind === "learn"
              ? t("Learn AWS")
              : kind === "services"
                ? t("Services Explorer")
                : kind === "architecture"
                  ? t("Visual Architecture")
                  : t("Compare Services")
          }
          description={
            kind === "architecture"
              ? t("Explore how AWS services work together.")
              : kind === "compare"
                ? t("Understand the differences and choose the right service.")
                : t(
                    "Build your knowledge with clear explanations and practical examples.",
                  )
          }
        />
      )}
      {item ? (
        <>
          <button
            className="secondary mb-5"
            onClick={() => {
              setParams(filter === "all" ? {} : { domain: filter });
              setInspect("");
            }}
          >
            {t("← Back to library")}
          </button>
          {concept ? (
            <Lesson key={concept.id} concept={concept} service={service} />
          ) : (
            <div className="card lesson-detail">
              <h2>{item.name}</h2>
              {compare && (
                <>
                  <div className="overflow-auto">
                    <table className="comparison-table">
                      <thead>
                        <tr>
                          <th>{t("Service or concept")}</th>
                          <th>{t("Primary function")}</th>
                          <th>{t("Use case")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {compare.items.map((id) => {
                          const c = concepts.find((x) => x.id === id)!;
                          return (
                            <tr key={id}>
                              <td>{c.name}</td>
                              <td>{c.summary}</td>
                              <td>{c.example}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="compare-grid">
                    {compare.items.map((id) => {
                      const c = concepts.find((x) => x.id === id)!;
                      return (
                        <div className="card" key={id}>
                          <h3>{c.name}</h3>
                          <p>{c.summary}</p>
                          <Diagram name={c.name} flow={c.flow} />
                          <Special name={c.name} />
                          <h4>{t("Choose when")}</h4>
                          <p>{lessonDetails[id].example}</p>
                          <h4>{t("Exam distinction")}</h4>
                          <p>{lessonDetails[id].exam}</p>
                          <Link className="orange" to={"/learn?id=" + id}>
                            {t("Read full lesson →")}
                          </Link>
                          <br />
                          <Link to={"/practice?concept=" + id}>
                            {t("Practice scenarios →")}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
              {architecture && (
                <>
                  <p className="lead">{architecture.summary}</p>
                  <Diagram
                    key={architecture.id}
                    name={architecture.name}
                    flow={architecture.flow}
                    onNode={setInspect}
                  />
                  <Special key={architecture.id} name={architecture.name} />
                  <h3>{t("How it works")}</h3>
                  {architecture.flow.map((s, i) => (
                    <div className="list-row" key={i}>
                      <span className="badge">{i + 1}</span>
                      <strong>{s}</strong>
                      <span>
                        {concepts.find((c) => c.name === s)?.summary ||
                          t("Initiates or receives the flow.")}
                      </span>
                    </div>
                  ))}
                  <h3>{t("Why these services?")}</h3>
                  <p>{architecture.rationale}</p>
                  <h3>{t("Benefits")}</h3>
                  <p>{architecture.benefit}</p>
                  <h3>{t("Limitations")}</h3>
                  <p>{architecture.limitation}</p>
                  <h3>{t("Alternative")}</h3>
                  <p>{architecture.alternative}</p>
                  {inspect && service && (
                    <div className="card mt-4">
                      <h3>{service.name}</h3>
                      <p>{service.summary}</p>
                      <p>{service.example}</p>
                      <Link to={"/services?id=" + service.id}>
                        {t("Full documentation →")}
                      </Link>
                    </div>
                  )}
                  <div className="chips mt-5">
                    {architecture.services.map((id) => (
                      <Link
                        className="secondary"
                        key={id}
                        to={"/practice?concept=" + id}
                      >
                        {t("Practice")}{" "}
                        {concepts.find((c) => c.id === id)?.name}
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          {kind === "learn" && (
            <div className="learning-domain-picker">
              {domains.map((domain) => {
                const topics = concepts.filter((c) => c.domain === domain.id);
                const completed = topics.filter((c) =>
                  p.lessons.includes(c.id),
                ).length;
                return (
                  <button
                    key={domain.id}
                    aria-pressed={filter === domain.id}
                    className={
                      "card learning-domain-card " +
                      (filter === domain.id ? "selected" : "")
                    }
                    onClick={() =>
                      setParams(
                        filter === domain.id ? {} : { domain: domain.id },
                      )
                    }
                  >
                    <span className="learning-domain-name">
                      {t(domain.name)}
                      <span className="badge">
                        {domain.weight}
                        {t("% exam")}
                      </span>
                    </span>
                    <span className="progress">
                      <span
                        style={{
                          width: (completed / topics.length) * 100 + "%",
                        }}
                      />
                    </span>
                    <small>
                      {completed} / {topics.length} {t("lessons")}
                    </small>
                  </button>
                );
              })}
            </div>
          )}
          <div className="filter-bar">
            <div className="search">
              <Search size={16} />
              <input
                aria-label={t("Search library")}
                placeholder={t("Search library…")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            {(kind === "services" || kind === "learn") && (
              <select
                aria-label={t("Filter library")}
                value={filter}
                onChange={(e) =>
                  setParams(
                    e.target.value === "all" ? {} : { domain: e.target.value },
                  )
                }
              >
                <option value="all">
                  {t(kind === "services" ? "All categories" : "All domains")}
                </option>
                {(kind === "services"
                  ? [...new Set(services.map((s) => s.category))].map((x) => ({
                      id: x,
                      name: x,
                    }))
                  : domains
                ).map((d) => (
                  <option key={d.id} value={d.id}>
                    {t(d.name)}
                  </option>
                ))}
              </select>
            )}
          </div>
          <p className="library-count">
            {filtered.length} {t("results")}
          </p>
          {!filtered.length && (
            <div className="card empty">
              <Search size={30} />
              <h2>{t("No results found")}</h2>
              <p>{t("Try a different search or clear the filters.")}</p>
              <button
                className="secondary mt-4"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                  setParams({});
                }}
              >
                {t("Clear filters")}
              </button>
            </div>
          )}
          <div className="library-grid">
            {filtered.map((x) => (
              <button
                className="card library-card"
                key={x.id}
                onClick={() =>
                  setParams({
                    id: x.id,
                    ...(filter === "all" ? {} : { domain: filter }),
                  })
                }
              >
                <div className="domain-icon d2">
                  {kind === "architecture" ? (
                    <Network />
                  ) : kind === "compare" ? (
                    <GitCompare />
                  ) : (
                    <Cloud />
                  )}
                </div>
                <h3>{x.name}</h3>
                {(kind === "learn" || kind === "services") &&
                  p.lessons.includes(x.id) && (
                    <span className="badge green">{t("Completed")}</span>
                  )}
                <p>
                  {"summary" in x
                    ? x.summary
                    : "flow" in x && Array.isArray(x.flow)
                      ? x.flow.join(" → ")
                      : "items" in x
                        ? x.items.length + t(" related concepts")
                        : ""}
                </p>
                <span className="orange">
                  {t("Explore")} <ArrowRight size={14} />
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}
