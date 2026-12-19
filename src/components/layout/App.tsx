import { translate, matchesSearch } from "../../utils/language";
import {
  BarChart3,
  Bookmark,
  BookOpen,
  Boxes,
  Brain,
  ChevronRight,
  ClipboardList,
  Cloud,
  GitCompare,
  GraduationCap,
  History,
  Layers,
  LayoutDashboard,
  Menu,
  Moon,
  Network,
  Search,
  Settings,
  Sun,
  Timer,
  X,
} from "lucide-react";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  useNavigate,
  useLocation,
  useParams,
} from "react-router-dom";
import { progressContext } from "../../hooks/progress";
import Dashboard from "../../pages/Dashboard";
import Exams from "../../pages/Exams";
import Flashcards from "../../pages/Flashcards";
import Library from "../../pages/Library";
import Practice from "../../pages/Practice";
import Preferences from "../../pages/Preferences";
import { concepts, loadProgress } from "../../utils/data";
const nav = [
  ["Dashboard", "", LayoutDashboard],
  ["Learn AWS", "learn", BookOpen],
  ["Services Explorer", "services", Boxes],
  ["Visual Architecture", "architecture", Network],
  ["Compare Services", "compare", GitCompare],
  ["Flashcards", "flashcards", Layers],
  ["Practice", "practice", ClipboardList],
  ["Smart Practice", "smart", Brain],
  ["Mock Exams", "exams", Timer],
  ["Review Mistakes", "review", History],
  ["Bookmarks", "bookmarks", Bookmark],
  ["Statistics", "statistics", BarChart3],
  ["Settings", "settings", Settings],
] as const;
export default function App() {
  const [p, set] = useState(loadProgress),
    [mobile, setMobile] = useState(false),
    [query, setQuery] = useState(""),
    [searchOpen, setSearchOpen] = useState(false),
    [saved, setSaved] = useState(true);
  const t = (text: string) => translate(p.language, text);
  const searchRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const route = useLocation();
  const matches = query.trim()
    ? concepts
        .filter(
          (c) =>
            matchesSearch(p.language, c.name, query) ||
            matchesSearch(p.language, c.summary, query),
        )
        .slice(0, 8)
    : [];
  function openConcept(id: string) {
    navigate("/learn?id=" + id);
    setQuery("");
    setSearchOpen(false);
  }
  const navigate = useNavigate();
  const { page = "" } = useParams();
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("light", p.theme === "light");
    document.documentElement.lang = p.language === "pt" ? "pt-PT" : "en";
  }, [p.theme, p.language]);
  useEffect(() => {
    try {
      localStorage.setItem("aws-study-v1", JSON.stringify(p));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, [p]);
  useEffect(() => {
    window.scrollTo(0, 0);
    setMobile(false);
    setSearchOpen(false);
    setQuery("");
  }, [route.pathname, route.search]);
  useEffect(() => {
    if (mobile) closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSearchOpen(false);
        if (mobile) {
          setMobile(false);
          menuRef.current?.focus();
        }
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobile]);
  const content =
    page === "learn" ||
    page === "services" ||
    page === "architecture" ||
    page === "compare" ? (
      <Library kind={page} key={page} />
    ) : page === "practice" ||
      page === "smart" ||
      page === "review" ||
      page === "bookmarks" ? (
      <Practice
        key={page + route.search}
        smart={page === "smart"}
        mode={
          page === "review" ? "wrong" : page === "bookmarks" ? "bookmarks" : ""
        }
      />
    ) : page === "exams" ? (
      <Exams />
    ) : page === "flashcards" ? (
      <Flashcards />
    ) : page === "settings" ? (
      <Preferences />
    ) : (
      <Dashboard stats={page === "statistics"} />
    );
  return (
    <progressContext.Provider value={{ p, set }}>
      <div className="app">
        {mobile && (
          <button
            className="sidebar-scrim"
            aria-label={t("Close navigation")}
            onClick={() => {
              setMobile(false);
              menuRef.current?.focus();
            }}
          />
        )}
        <aside
          id="navigation"
          className={mobile ? "sidebar visible" : "sidebar"}
          aria-label={t("Navigation")}
        >
          <button
            ref={closeRef}
            className="icon-button sidebar-close"
            aria-label={t("Close navigation")}
            onClick={() => {
              setMobile(false);
              menuRef.current?.focus();
            }}
          >
            <X size={20} />
          </button>
          <Link to="/" className="brand" onClick={() => setMobile(false)}>
            <div className="brand-icon">
              <Cloud size={25} />
            </div>
            <div>
              Cloud<span>Practice</span>
              <small>{"AWS · CLF-C02"}</small>
            </div>
          </Link>
          <div className="nav-label">{t("WORKSPACE")}</div>
          {nav.map(([label, path, Icon], i) => (
            <React.Fragment key={path}>
              {i === 1 && <div className="nav-label">{t("LEARN")}</div>}
              {i === 5 && (
                <div className="nav-label">{t("PRACTICE & REVIEW")}</div>
              )}
              {i === 10 && <div className="nav-label">{t("INSIGHTS")}</div>}
              <NavLink end to={"/" + path} onClick={() => setMobile(false)}>
                <Icon size={18} />
                <span>{t(label)}</span>
                {path === "bookmarks" && p.bookmarks.length > 0 && (
                  <span className="nav-count">{p.bookmarks.length}</span>
                )}
              </NavLink>
            </React.Fragment>
          ))}
          <div className="sidebar-bottom">
            <div className="cert">
              <GraduationCap size={22} />
              <div>
                <strong>CLF-C02</strong>
                <small>{t("Cloud Practitioner")}</small>
              </div>
            </div>
            <span className={"local-dot" + (saved ? "" : " unsaved")} />{" "}
            {saved ? t("Local progress saved") : t("Unable to save progress")}
          </div>
        </aside>
        <div className="main">
          <header>
            <button
              ref={menuRef}
              aria-expanded={mobile}
              aria-controls="navigation"
              className="icon-button mobile-menu"
              onClick={() => setMobile(!mobile)}
              aria-label={t("Menu")}
            >
              <Menu />
            </button>
            <div className="breadcrumb">
              {t("Workspace")} <ChevronRight size={15} />{" "}
              <span>
                {t(nav.find((x) => x[1] === page)?.[0] || "Dashboard")}
              </span>
            </div>
            <div
              className="global-search"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget))
                  setSearchOpen(false);
              }}
            >
              <Search size={17} />
              <input
                ref={searchRef}
                aria-label={t("Search services and concepts")}
                placeholder={t("Search concepts…")}
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && matches.length)
                    openConcept(matches[0].id);
                }}
              />
              <kbd className="search-shortcut">Ctrl K</kbd>
              {searchOpen && query.trim() && (
                <div className="search-results">
                  {matches.length ? (
                    matches.map((c) => (
                      <button key={c.id} onClick={() => openConcept(c.id)}>
                        <Cloud size={16} /> <span>{t(c.name)}</span>{" "}
                        <ChevronRight size={14} />
                      </button>
                    ))
                  ) : (
                    <p>{t("No matching concepts.")}</p>
                  )}
                </div>
              )}
            </div>
            <button
              className="icon-button"
              aria-label={t("Toggle theme")}
              onClick={() =>
                set((x) => ({
                  ...x,
                  theme: x.theme === "dark" ? "light" : "dark",
                }))
              }
            >
              {p.theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </header>
          <main key={page} className="page-content">
            {content}
          </main>
          <footer>
            {t(
              "AWS Cloud Practice · Independent learning platform · Local data only",
            )}
          </footer>
        </div>
      </div>
    </progressContext.Provider>
  );
}
