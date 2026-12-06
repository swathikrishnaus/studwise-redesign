"use client";

import Link from "next/link";
import { useState } from "react";
import type { CSSProperties } from "react";
import Flag from "@/components/shared/Flag";
import { Icon } from "@/components/shared/PageKit";
import { REGIONS } from "@/data/destinationTypes";
import type { DestinationCard, Region } from "@/data/destinationTypes";

const ARROW = "M5 12h14m-6-6 6 6-6 6";
const CARDS = "M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z";
const TABLE = "M3 5h18v14H3V5Zm0 5h18M9 10v9";

const FACTS: { key: keyof DestinationCard["glance"]; label: string }[] = [
  { key: "intakes", label: "Intakes" },
  { key: "tuition", label: "Tuition / year" },
  { key: "work", label: "Part-time work" },
  { key: "postStudy", label: "Post-study work" },
];

function Card({ d, i }: { d: DestinationCard; i: number }) {
  return (
    <article
      className="tm-enter group relative flex flex-col rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-slate-900/[0.06] transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]"
      style={{ animationDelay: `${Math.min(i, 8) * 0.04}s` } as CSSProperties}
    >
      <div className="flex items-center justify-between gap-3">
        <Flag code={d.code} className="w-12 h-8 rounded-md" sizes="48px" />
        <span className="text-xs text-slate-500">{d.region}</span>
      </div>
      <h3 className="mt-5 text-2xl tracking-[-0.03em] text-slate-900 transition-colors group-hover:text-[#0a7fb3]">
        <Link
          href={`/study-destinations/${d.slug}`}
          className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-[#009cd9]"
        >
          {d.name}
        </Link>
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed text-slate-600 line-clamp-2">{d.summary}</p>
      <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-100">
        {FACTS.map((f) => (
          <div key={f.key} className="bg-white p-3">
            <dt className="text-[11px] uppercase tracking-[0.14em] text-slate-500">{f.label}</dt>
            <dd className="mt-1 text-sm leading-snug text-slate-900">{d.glance[f.key]}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm text-[#0a7fb3]">
        {d.full ? "Read the full guide" : "See key facts"}
        <Icon d={ARROW} className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
      </p>
    </article>
  );
}

function CompareTable({ items }: { items: DestinationCard[] }) {
  const cols: { key: keyof DestinationCard["glance"]; label: string }[] = [
    { key: "intakes", label: "Intakes" },
    { key: "tuition", label: "Tuition / year" },
    { key: "living", label: "Living cost / year" },
    { key: "work", label: "Part-time work" },
    { key: "postStudy", label: "Post-study work" },
  ];
  return (
    <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-slate-900/[0.06]" tabIndex={0} aria-label="Destinations compared (scrolls sideways)">
      <table className="w-full min-w-[880px] text-left text-sm">
        <caption className="sr-only">Intakes, costs and work rights by destination</caption>
        <thead>
          <tr className="border-b border-slate-100 text-[11px] uppercase tracking-[0.14em] text-slate-500">
            <th scope="col" className="sticky left-0 z-10 bg-white px-4 py-4 font-normal">
              Country
            </th>
            {cols.map((c) => (
              <th key={c.key} scope="col" className="px-4 py-4 font-normal">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((d) => (
            <tr key={d.slug} className="group align-top hover:bg-slate-50/70">
              <th scope="row" className="sticky left-0 z-10 bg-white px-4 py-4 font-normal group-hover:bg-slate-50">
                <Link href={`/study-destinations/${d.slug}`} className="inline-flex items-center gap-2.5 text-slate-900 hover:text-[#0a7fb3]">
                  <Flag code={d.code} className="w-6 h-4" />
                  {d.name}
                </Link>
              </th>
              {cols.map((c) => (
                <td key={c.key} className="px-4 py-4 leading-snug text-slate-600">
                  {d.glance[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DestinationExplorer({ destinations }: { destinations: DestinationCard[] }) {
  const [region, setRegion] = useState<Region | "All">("All");
  const [view, setView] = useState<"cards" | "compare">("cards");
  const shown = destinations.filter((d) => region === "All" || d.region === region);

  const tab = (active: boolean) =>
    `inline-flex items-center gap-1.5 h-11 px-4 rounded-full text-sm ring-1 transition-colors ${
      active ? "bg-slate-900 text-white ring-slate-900" : "bg-white text-slate-700 ring-slate-200 hover:ring-[#009cd9] hover:text-[#0a7fb3]"
    }`;
  const toggle = (active: boolean) =>
    `inline-flex items-center gap-2 h-9 px-3.5 rounded-full text-sm transition-colors ${
      active ? "bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]" : "text-slate-600 hover:text-slate-900"
    }`;

  return (
    <div>
      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        <div role="group" aria-label="Filter by region" className="flex flex-wrap items-center gap-2">
          {(["All", ...REGIONS.filter((r) => destinations.some((d) => d.region === r))] as const).map((r) => (
            <button key={r} type="button" aria-pressed={region === r} onClick={() => setRegion(r)} className={tab(region === r)}>
              {r === "All" ? "All destinations" : r}
            </button>
          ))}
        </div>
        <div role="group" aria-label="View" className="lg:ml-auto inline-flex self-start items-center gap-1 rounded-full bg-slate-200/60 p-1">
          <button type="button" aria-pressed={view === "cards"} onClick={() => setView("cards")} className={toggle(view === "cards")}>
            <Icon d={CARDS} className="w-4 h-4" />
            Cards
          </button>
          <button type="button" aria-pressed={view === "compare"} onClick={() => setView("compare")} className={toggle(view === "compare")}>
            <Icon d={TABLE} className="w-4 h-4" />
            Compare
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {shown.length} destinations shown
      </p>

      <div key={`${region}-${view}`} className="mt-8 sm:mt-10">
        {view === "cards" ? (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4">
            {shown.map((d, i) => (
              <Card key={d.slug} d={d} i={i} />
            ))}
          </div>
        ) : (
          <CompareTable items={shown} />
        )}
      </div>
    </div>
  );
}
