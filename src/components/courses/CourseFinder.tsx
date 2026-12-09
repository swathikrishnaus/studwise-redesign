"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import { Icon, toneAt } from "@/components/shared/PageKit";
import { openAdvisorDialog } from "@/components/shared/AdvisorDialog";
import { getLenis } from "@/components/layout/SmoothScroll";
import CloudButton from "@/components/ui/CloudButton";
import Flag from "@/components/shared/Flag";
import { COUNTRIES, DEGREES, courseAreas, courseCountries } from "@/data/courses";
import type { Course, CourseArea, CountryCode, Degree } from "@/data/courses";

const SEARCH = "M21 21l-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z";
const CLOSE = "M6 18 18 6M6 6l12 12";
const GRID = "M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z";
const FILTER = "M4 6h16M7 12h10m-7 6h4";
const ARROW = "M5 12h14m-6-6 6 6-6 6";

/* The chosen area and country live in the URL (?area=it-data&country=de),
   so a link can open the finder already filtered; the degree and search
   are kept on the page */
const URL_EVENT = "courses:url";
function subscribeToUrl(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(URL_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(URL_EVENT, onChange);
  };
}
function useUrlFilters() {
  const search = useSyncExternalStore(subscribeToUrl, () => window.location.search, () => "");
  const params = new URLSearchParams(search);
  const area = params.get("area");
  const country = params.get("country");
  return {
    area: courseAreas.some((a) => a.id === area) ? area! : "all",
    country: country && country in COUNTRIES ? (country as CountryCode) : null,
  };
}
function writeParam(name: "area" | "country", value: string | null) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(name, value);
  else url.searchParams.delete(name);
  if (url.href === window.location.href) return;
  history.replaceState(null, "", url);
  window.dispatchEvent(new Event(URL_EVENT));
}

const suits = (area: CourseArea, course: Course) => course.suits ?? area.suits;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

type Filters = { area: string; degree: Degree | null; country: CountryCode | null; q: string };

/** Courses matching every filter except the ones named in `skip`, grouped by area */
function match(f: Filters, skip: (keyof Filters)[] = []) {
  const words = skip.includes("q") ? [] : f.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return courseAreas
    .filter((a) => skip.includes("area") || f.area === "all" || a.id === f.area)
    .map((area) => ({
      area,
      courses: area.courses.filter((c) => {
        if (!skip.includes("degree") && f.degree && !suits(area, c).includes(f.degree)) return false;
        if (!skip.includes("country") && f.country && !c.countries.includes(f.country)) return false;
        if (!words.length) return true;
        const hay = [c.award, c.title, c.text, area.name, ...c.countries.map((k) => COUNTRIES[k])].join(" ").toLowerCase();
        return words.every((w) => hay.includes(w));
      }),
    }))
    .filter((g) => g.courses.length);
}
const total = (groups: ReturnType<typeof match>) => groups.reduce((n, g) => n + g.courses.length, 0);

function FilterHeading({ children }: { children: string }) {
  return <h3 className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{children}</h3>;
}

function CourseCard({
  area,
  course,
  country,
  i,
  guides,
}: {
  area: CourseArea;
  course: Course;
  country: CountryCode | null;
  i: number;
  guides: Partial<Record<CountryCode, string>>;
}) {
  const open = suits(area, course).length === DEGREES.length;
  return (
    <article
      className="tm-enter flex flex-col rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-slate-900/[0.06] transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]"
      style={{ animationDelay: `${Math.min(i, 6) * 0.04}s` } as CSSProperties}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center h-7 px-2.5 rounded-md bg-[#e3f4fc] text-[13px] font-medium tracking-wide text-[#0a7fb3]">
          {course.award}
        </span>
        {course.highlight && (
          <span className="inline-flex items-center h-7 px-2.5 rounded-md bg-[#fdf1df] text-[13px] text-[#b45309]">{course.highlight}</span>
        )}
      </div>
      <h4 className="mt-4 text-xl sm:text-[1.35rem] leading-snug tracking-[-0.02em] text-slate-900">{course.title}</h4>
      <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{course.text}</p>

      <div className="mt-auto pt-6">
        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Best countries</p>
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Best countries">
          {course.countries.map((k) => {
            const chip = `inline-flex items-center gap-1.5 h-8 pl-2.5 pr-2.5 rounded-full text-[13px] ring-1 ${
              k === country ? "bg-[#e3f4fc] text-[#0a7fb3] ring-[#009cd9]/40" : "bg-slate-50 text-slate-700 ring-slate-900/[0.06]"
            }`;
            const guide = guides[k];
            return (
              <li key={k}>
                {/* Each country links to its destination guide */}
                {guide ? (
                  <Link href={`/study-destinations/${guide}`} className={`${chip} transition-colors hover:ring-[#009cd9] hover:text-[#0a7fb3]`}>
                    <Flag code={k} />
                    {COUNTRIES[k]}
                    <span className="sr-only"> study guide</span>
                  </Link>
                ) : (
                  <span className={chip}>
                    <Flag code={k} />
                    {COUNTRIES[k]}
                  </span>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-[13px] text-slate-500">
            {open ? "Open to all graduates" : <>Suits {suits(area, course).join(", ")}</>}
          </p>
          <button
            type="button"
            onClick={() => openAdvisorDialog()}
            aria-haspopup="dialog"
            className="group/enq inline-flex items-center gap-1.5 text-sm text-[#0a7fb3] hover:text-[#009cd9] focus-visible:outline-none focus-visible:underline"
          >
            Enquire
            <span className="sr-only"> about {course.award} {course.title}</span>
            <Icon d={ARROW} className="w-4 h-4 transition-transform group-hover/enq:translate-x-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function CourseFinder({ guides = {} }: { guides?: Partial<Record<CountryCode, string>> }) {
  const { area, country } = useUrlFilters();
  const [degree, setDegree] = useState<Degree | null>(null);
  const setCountry = (k: CountryCode | null) => writeParam("country", k);
  const [query, setQuery] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  // 26 courses: filtering on every render is cheap enough to skip memoising
  const f: Filters = { area, degree, country, q: query };
  const groups = match(f);
  // Facet counts: how many courses each choice would show with the other filters kept
  const areaCounts: Record<string, number> = { all: 0 };
  for (const g of match(f, ["area"])) {
    areaCounts[g.area.id] = g.courses.length;
    areaCounts.all += g.courses.length;
  }
  const countryCounts: Partial<Record<CountryCode, number>> = {};
  for (const g of match(f, ["country"])) for (const c of g.courses) for (const k of c.countries) countryCounts[k] = (countryCounts[k] ?? 0) + 1;

  const shown = total(groups);
  const refinements = (degree ? 1 : 0) + (country ? 1 : 0) + (query.trim() ? 1 : 0);
  const areaName = courseAreas.find((a) => a.id === area)?.name;

  const pickArea = (id: string) => {
    writeParam("area", id === "all" ? null : id);
    const el = resultsRef.current;
    if (!el || el.getBoundingClientRect().top < 140) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(el, { offset: -96, duration: 0.9 });
    else el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const clearAll = () => {
    setDegree(null);
    setCountry(null);
    setQuery("");
    writeParam("area", null);
  };

  const chip = (active: boolean) =>
    `inline-flex items-center h-9 px-3.5 rounded-full text-sm ring-1 transition-colors ${
      active ? "bg-slate-900 text-white ring-slate-900" : "bg-white text-slate-700 ring-slate-200 hover:ring-[#009cd9] hover:text-[#0a7fb3]"
    }`;

  return (
    <div>
      {/* ---------------- Area of interest ---------------- */}
      <section aria-labelledby="areas-heading">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <h2 id="areas-heading" className="max-w-2xl text-2xl sm:text-3xl tracking-[-0.03em] text-slate-900">
            Choose your area of interest
          </h2>
          <p className="max-w-md text-[15px] text-slate-500">
            Explore available Master&apos;s programs and the top study destinations for each.
          </p>
        </div>

        <div role="group" aria-label="Area of interest" className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
          {[{ id: "all", name: "All study areas", icon: GRID, tag: "Browse every program" }, ...courseAreas].map((a, i) => {
            const active = area === a.id;
            const tone = i === 0 ? { bg: "bg-slate-100", ink: "text-slate-700" } : toneAt(i - 1);
            const n = areaCounts[a.id] ?? 0;
            return (
              <button
                key={a.id}
                type="button"
                aria-pressed={active}
                onClick={() => pickArea(a.id)}
                className={`group relative flex flex-col items-start text-left rounded-2xl p-4 sm:p-5 ring-1 transition-[background-color,box-shadow] ${
                  active
                    ? "bg-[#e3f4fc] ring-2 ring-[#009cd9]"
                    : "bg-white ring-slate-900/[0.06] hover:ring-[#009cd9]/50 hover:shadow-[0_14px_30px_-22px_rgba(15,23,42,0.4)]"
                } ${n === 0 && !active ? "opacity-55" : ""}`}
              >
                <span className={`grid place-items-center w-10 h-10 rounded-xl ${active ? "bg-white text-[#0a7fb3]" : `${tone.bg} ${tone.ink}`}`}>
                  <Icon d={a.icon} className="w-5 h-5" />
                </span>
                <span className="mt-5 sm:mt-6 text-[15px] sm:text-lg leading-snug tracking-tight text-slate-900">{a.name}</span>
                <span className="mt-1 text-[13px] text-slate-500 tabular-nums">{plural(n, "program")}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ---------------- Finder ---------------- */}
      <div ref={resultsRef} id="programs" className="scroll-mt-28 mt-14 sm:mt-20 grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Filters */}
        <aside aria-label="Refine programs" className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-28">
          <div className="rounded-2xl bg-white p-4 sm:p-5 ring-1 ring-slate-900/[0.06]">
            <label className="group/search relative block">
              <span className="sr-only">Search programs</span>
              <span className="pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 grid place-items-center w-8 h-8 rounded-full bg-sky-50 text-[#0a7fb3] transition-colors group-focus-within/search:bg-[#009cd9] group-focus-within/search:text-white">
                <Icon d={SEARCH} className="w-4 h-4" />
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search, e.g. Data Science"
                className="w-full h-11 rounded-full bg-slate-50 pl-12 pr-11 text-[15px] text-slate-900 placeholder:text-slate-500 outline-none ring-1 ring-slate-900/[0.06] transition-shadow focus:bg-white focus:shadow-[0_0_0_3px_rgba(0,156,217,0.18)] [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 grid place-items-center w-7 h-7 rounded-full bg-slate-200/70 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
                >
                  <Icon d={CLOSE} className="w-3.5 h-3.5" />
                </button>
              )}
            </label>

            {/* Phones: the degree and country filters fold away */}
            <button
              type="button"
              onClick={() => setPanelOpen((o) => !o)}
              aria-expanded={panelOpen}
              aria-controls="course-filters"
              className="lg:hidden mt-3 flex w-full items-center justify-between h-11 px-4 rounded-full bg-slate-900 text-sm text-white"
            >
              <span className="inline-flex items-center gap-2">
                <Icon d={FILTER} className="w-4 h-4" />
                Filter by degree &amp; country
              </span>
              {degree || country ? (
                <span className="grid place-items-center min-w-6 h-6 px-1.5 rounded-full bg-[#009cd9] text-xs tabular-nums">
                  {(degree ? 1 : 0) + (country ? 1 : 0)}
                </span>
              ) : (
                <span aria-hidden="true">{panelOpen ? "−" : "+"}</span>
              )}
            </button>

            <div id="course-filters" className={`${panelOpen ? "block" : "hidden"} lg:block`}>
              <div className="mt-6">
                <FilterHeading>I studied</FilterHeading>
                <div role="group" aria-label="Your bachelor's degree" className="mt-3 flex flex-wrap gap-1.5">
                  {DEGREES.map((d) => (
                    <button key={d} type="button" aria-pressed={degree === d} onClick={() => setDegree(degree === d ? null : d)} className={chip(degree === d)}>
                      {d}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  A guide only. Each university sets its own entry requirements.
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-6">
                <FilterHeading>I want to study in</FilterHeading>
                <div role="group" aria-label="Study destination" className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5">
                  {courseCountries.map((k) => {
                    const n = countryCounts[k] ?? 0;
                    const active = country === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={active}
                        disabled={n === 0 && !active}
                        onClick={() => setCountry(active ? null : k)}
                        className={`flex items-center gap-2 h-10 pl-3 pr-3 rounded-full text-sm ring-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                          active
                            ? "bg-[#e3f4fc] text-[#0a7fb3] ring-[#009cd9]"
                            : "bg-white text-slate-700 ring-slate-200 enabled:hover:ring-[#009cd9] enabled:hover:text-[#0a7fb3]"
                        }`}
                      >
                        <Flag code={k} className="w-6 h-4" />
                        <span className="truncate">{COUNTRIES[k]}</span>
                        <span className="ml-auto text-xs tabular-nums text-slate-400">{n}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {(refinements > 0 || area !== "all") && (
              <button
                type="button"
                onClick={clearAll}
                className="mt-6 w-full h-10 rounded-full text-sm text-slate-600 ring-1 ring-slate-200 hover:text-[#0a7fb3] hover:ring-[#009cd9] transition-colors"
              >
                Clear all filters
              </button>
            )}
          </div>
        </aside>

        {/* Results */}
        <div className="lg:col-span-8 xl:col-span-9 min-w-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <p className="text-[15px] text-slate-600" aria-live="polite">
              <span className="text-slate-900">{plural(shown, "program")}</span>
              {areaName ? <> in {areaName}</> : groups.length > 1 ? <> across {plural(groups.length, "study area")}</> : null}
            </p>
            {(degree || country) && (
              <ul className="flex flex-wrap gap-1.5" aria-label="Active filters">
                {degree && (
                  <li>
                    <button type="button" onClick={() => setDegree(null)} className="inline-flex items-center gap-1.5 h-8 pl-3 pr-2 rounded-full bg-white text-[13px] text-slate-700 ring-1 ring-slate-200 hover:ring-[#009cd9]">
                      Studied {degree}
                      <Icon d={CLOSE} className="w-3.5 h-3.5 text-slate-400" />
                      <span className="sr-only">, remove filter</span>
                    </button>
                  </li>
                )}
                {country && (
                  <li>
                    <button type="button" onClick={() => setCountry(null)} className="inline-flex items-center gap-1.5 h-8 pl-2.5 pr-2 rounded-full bg-white text-[13px] text-slate-700 ring-1 ring-slate-200 hover:ring-[#009cd9]">
                      <Flag code={country} />
                      {COUNTRIES[country]}
                      <Icon d={CLOSE} className="w-3.5 h-3.5 text-slate-400" />
                      <span className="sr-only">, remove filter</span>
                    </button>
                  </li>
                )}
              </ul>
            )}
          </div>

          {shown === 0 ? (
            <div className="mt-6 rounded-3xl bg-white ring-1 ring-slate-900/5 px-6 py-14 text-center">
              <p className="text-xl tracking-tight text-slate-900">No programs match these filters.</p>
              <p className="mt-2 text-slate-500">Try fewer filters, or ask a counsellor. There are more courses than we can list here.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <CloudButton onClick={clearAll}>Show all programs</CloudButton>
              </div>
            </div>
          ) : (
            <div key={`${area}-${degree}-${country}-${query.trim()}`} className="mt-6 space-y-12 sm:space-y-14">
              {groups.map(({ area: a, courses }) => {
                const tone = toneAt(courseAreas.indexOf(a));
                return (
                  <section key={a.id} aria-labelledby={`area-${a.id}`}>
                    <header className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
                      <span className={`grid place-items-center shrink-0 w-12 h-12 rounded-2xl ${tone.bg} ${tone.ink}`}>
                        <Icon d={a.icon} className="w-6 h-6" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                          <h3 id={`area-${a.id}`} className="text-2xl sm:text-[1.75rem] tracking-[-0.03em] text-slate-900">
                            {a.name}
                          </h3>
                          <span className={`inline-flex items-center h-7 px-3 rounded-full text-xs ${tone.bg} ${tone.ink}`}>{a.tag}</span>
                        </div>
                        <p className="mt-2 max-w-3xl text-[15px] sm:text-base leading-relaxed text-slate-600">{a.text}</p>
                      </div>
                    </header>
                    <div className="mt-6 grid md:grid-cols-2 2xl:grid-cols-3 gap-3 sm:gap-4">
                      {courses.map((c, i) => (
                        <CourseCard key={c.title} area={a} course={c} country={country} i={i} guides={guides} />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
