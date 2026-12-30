import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import HeroHeader from "@/components/hero/HeroHeader";
import BlogCta from "@/components/blog/BlogCta";
import Flag from "@/components/shared/Flag";
import CloudButton from "@/components/ui/CloudButton";
import { Icon, gutter, toneAt } from "@/components/shared/PageKit";
import { destinations, getDestination } from "@/data/destinations";
import type { Fact } from "@/data/destinationTypes";
import { courseAreas } from "@/data/courses";
import { formatPostDate } from "@/data/blogShared";
import { getPostSummaries } from "@/sanity/content";

// Only the destinations in data/destinations.ts exist; any other slug is a 404
export const dynamicParams = false;

export function generateStaticParams() {
  return destinations.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata(props: PageProps<"/study-destinations/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const d = getDestination(slug);
  if (!d) return {};
  const description = `Study in ${d.inName ?? d.name}: intakes, visa rules, tuition and living costs, work rights and post-study options for Indian students. ${d.summary}`.slice(0, 160);
  return {
    title: `Study in ${d.inName ?? d.name}`,
    description,
    alternates: { canonical: `/study-destinations/${d.slug}` },
  };
}

const ICONS = {
  calendar: "M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z",
  passport: "M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm6 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-3 3.5h6",
  wallet: "M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7Zm0 0 12-3v3m-1 6.5h2",
  briefcase: "M9 6V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1m-11 0h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm-1 6h18",
  chat: "M8 9h8M8 13h5m-9 8 3.5-3H19a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v15Z",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm-3.6-1.2L7 21l5-2.5 5 2.5-1.4-7.2",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6l1-7Z",
  cap: "M12 14l9-5-9-5-9 5 9 5zm0 0v6m-6.5-9.4V16c0 1.1 2.9 3 6.5 3s6.5-1.9 6.5-3v-5.4",
  news: "M5 4h11a1 1 0 0 1 1 1v13a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1Zm12 5h2a1 1 0 0 1 1 1v8a2 2 0 0 1-2 2M8 8h5m-5 4h5m-5 4h3",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
};
const ARROW = "M5 12h14m-6-6 6 6-6 6";

const formatChecked = (date: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${date}T00:00:00`));

function Section({ id, title, icon, i, children }: { id: string; title: string; icon: string; i: number; children: ReactNode }) {
  const tone = toneAt(i);
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-28 rounded-3xl bg-white ring-1 ring-slate-900/5 p-5 sm:p-8">
      <div className="flex items-center gap-3">
        <span className={`grid place-items-center shrink-0 w-10 h-10 rounded-xl ${tone.bg} ${tone.ink}`}>
          <Icon d={icon} className="w-5 h-5" />
        </span>
        <h2 id={`${id}-heading`} className="text-2xl sm:text-[1.75rem] tracking-[-0.03em] text-slate-900">
          {title}
        </h2>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Facts({ items }: { items: Fact[] }) {
  return (
    <dl className="divide-y divide-slate-100 border-y border-slate-100">
      {items.map((f) => (
        <div key={f.label} className="grid sm:grid-cols-[minmax(0,12rem)_1fr] gap-1 sm:gap-6 py-3.5">
          <dt className="text-sm text-slate-500">{f.label}</dt>
          <dd className="text-[15px] sm:text-base leading-relaxed text-slate-900">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((t) => (
        <li key={t} className="flex gap-3 text-[15px] sm:text-base leading-relaxed text-slate-700">
          <span className="mt-[0.6em] w-1.5 h-1.5 shrink-0 rounded-full bg-[#009cd9]" aria-hidden="true" />
          {t}
        </li>
      ))}
    </ul>
  );
}

export default async function DestinationPage(props: PageProps<"/study-destinations/[slug]">) {
  const { slug } = await props.params;
  const d = getDestination(slug);
  if (!d) notFound();

  const g = d.guide;
  const inName = d.inName ?? d.name;
  // Master's programs from the course finder that list this country
  const courses = courseAreas
    .map((a) => ({ area: a, courses: a.courses.filter((c) => (c.countries as string[]).includes(d.code)) }))
    .filter((x) => x.courses.length);
  const news = (await getPostSummaries()).filter((p) => p.kicker === d.short).slice(0, 3);
  const others = destinations.filter((o) => o.slug !== d.slug && o.region === d.region).concat(destinations.filter((o) => o.region !== d.region)).slice(0, 8);

  const nav = [
    ...(g
      ? [
          { id: "intakes", label: "Intakes & deadlines" },
          { id: "visa", label: "Visa basics" },
          { id: "costs", label: "Tuition & living costs" },
          { id: "work", label: "Work & post-study" },
          { id: "english", label: "English requirements" },
          { id: "scholarships", label: "Scholarships" },
        ]
      : [{ id: "key-facts", label: "Key facts" }]),
    ...(d.changes.length ? [{ id: "changes", label: "Latest rule changes" }] : []),
    ...(courses.length ? [{ id: "courses", label: "Popular Master's courses" }] : []),
    ...(news.length ? [{ id: "news", label: "News" }] : []),
    { id: "sources", label: "Sources" },
  ];

  const glance = [
    { label: "Intakes", value: d.glance.intakes },
    { label: "Tuition / year", value: d.glance.tuition },
    { label: "Living cost / year", value: d.glance.living },
    { label: "Part-time work", value: d.glance.work },
    { label: "Post-study work", value: d.glance.postStudy },
  ];

  let n = 0;

  return (
    <div className="bg-[#F1F5F9]">
      <HeroHeader />

      <div className={`${gutter} pb-16 sm:pb-20 lg:pb-24`}>
        {/* ---------------- Banner ---------------- */}
        <header className="rounded-3xl bg-white ring-1 ring-slate-900/5 px-6 pt-10 pb-8 sm:px-10 sm:pt-14 lg:px-14 lg:pt-16 lg:pb-12">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <li>
                <Link href="/study-destinations" className="hover:text-[#0a7fb3]">
                  Study destinations
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-[#0a7fb3]">{d.name}</li>
            </ol>
          </nav>
          <div className="mt-8 grid lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-7">
              <Flag code={d.code} className="w-16 h-11 sm:w-20 sm:h-14 rounded-lg" sizes="80px" />
              <h1 className="banner-title mt-6 text-slate-900">
                Study in <span className="text-[#0a7fb3]">{inName}</span>
              </h1>
            </div>
            <div className="lg:col-span-5 lg:pb-2">
              <p className="body-lead text-slate-600">{d.summary}</p>
              <p className="mt-4 text-sm text-slate-500">
                {d.region} · Last checked <time dateTime={d.checked}>{formatChecked(d.checked)}</time>
              </p>
            </div>
          </div>
          <dl className="mt-10 sm:mt-12 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2 sm:gap-3">
            {glance.map((f, i) => {
              const tone = toneAt(i);
              return (
                <div key={f.label} className={`rounded-2xl ${tone.bg} p-4 sm:p-5 ${i === 4 ? "col-span-2 md:col-span-1" : ""}`}>
                  <dt className="text-[11px] uppercase tracking-[0.14em] text-slate-600">{f.label}</dt>
                  <dd className="mt-2 text-base sm:text-lg leading-snug tracking-tight text-slate-900">{f.value}</dd>
                </div>
              );
            })}
          </dl>
        </header>

        {/* ---------------- Guide ---------------- */}
        <div className="mt-10 sm:mt-14 grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <aside className="lg:col-span-3 lg:sticky lg:top-28">
            <nav aria-label="On this page" className="rounded-2xl bg-white ring-1 ring-slate-900/5 p-4 sm:p-5">
              <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">On this page</p>
              <ol className="mt-3 flex flex-wrap lg:flex-col gap-1.5 lg:gap-0.5">
                {nav.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="block rounded-full lg:rounded-lg px-3 py-1.5 lg:py-2 text-sm text-slate-700 ring-1 ring-slate-200 lg:ring-0 hover:bg-[#e3f4fc] hover:text-[#0a7fb3]"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="hidden lg:block mt-4 rounded-2xl bg-[#0b2a45] text-white p-5">
              <p className="text-lg leading-snug tracking-tight">Planning to study in {inName}?</p>
              <p className="mt-2 text-sm leading-relaxed text-white/70">Get a free session with a Studwise counsellor about courses, universities and visas.</p>
              {/* Opens the advisor popup with this country already chosen */}
              <CloudButton
                href="#consultation-panel"
                data-destination={d.short}
                data-destination-label={inName}
                data-destination-flag={d.code}
                variant="white"
                size="sm"
                className="mt-5"
              >
                Book free advisory
              </CloudButton>
            </div>
          </aside>

          <div className="lg:col-span-9 min-w-0 space-y-4 sm:space-y-5">
            {g ? (
              <>
                <Section id="intakes" title="Intakes & deadlines" icon={ICONS.calendar} i={n++}>
                  <div className="grid md:grid-cols-2 gap-6 md:gap-10">
                    <div>
                      <h3 className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Intakes</h3>
                      <div className="mt-3">
                        <Bullets items={g.intakes} />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Deadlines</h3>
                      <div className="mt-3">
                        <Bullets items={g.deadlines} />
                      </div>
                    </div>
                  </div>
                </Section>

                <Section id="visa" title="Visa basics" icon={ICONS.passport} i={n++}>
                  <Facts items={g.visa} />
                  <h3 className="mt-6 text-[11px] uppercase tracking-[0.18em] text-slate-500">Key documents</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {g.documents.map((doc) => (
                      <li key={doc} className="inline-flex items-center h-9 px-3.5 rounded-full bg-slate-50 text-sm text-slate-700 ring-1 ring-slate-900/[0.06]">
                        {doc}
                      </li>
                    ))}
                  </ul>
                </Section>

                <Section id="costs" title="Tuition & living costs" icon={ICONS.wallet} i={n++}>
                  <Facts items={g.costs} />
                </Section>

                <Section id="work" title="Work & post-study" icon={ICONS.briefcase} i={n++}>
                  <Facts items={g.work} />
                </Section>

                <div className="grid md:grid-cols-2 gap-4 sm:gap-5">
                  <Section id="english" title="English requirements" icon={ICONS.chat} i={n++}>
                    <Bullets items={g.english} />
                  </Section>
                  <Section id="scholarships" title="Scholarships" icon={ICONS.award} i={n++}>
                    <Bullets items={g.scholarships} />
                  </Section>
                </div>
              </>
            ) : (
              <Section id="key-facts" title="Key facts" icon={ICONS.list} i={n++}>
                {/* The banner already shows the five headline figures */}
                {d.highlights && <Bullets items={d.highlights} />}
                <p className="mt-6 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
                  Entry, visa and cost details vary by university and city. A Studwise counsellor can give you the full picture for your profile.
                </p>
              </Section>
            )}

            {d.changes.length > 0 && (
              <Section id="changes" title="Latest rule changes" icon={ICONS.bolt} i={n++}>
                <ol className="relative space-y-5 border-l border-slate-200 pl-6">
                  {d.changes.map((c) => (
                    <li key={c.text} className="relative">
                      <span className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#009cd9] ring-4 ring-white" aria-hidden="true" />
                      <p className="text-xs uppercase tracking-[0.14em] text-[#0a7fb3]">{c.date}</p>
                      <p className="mt-1 text-[15px] sm:text-base leading-relaxed text-slate-700">{c.text}</p>
                    </li>
                  ))}
                </ol>
              </Section>
            )}

            {courses.length > 0 && (
              <Section id="courses" title={`Popular Master's courses in ${inName}`} icon={ICONS.cap} i={n++}>
                <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
                  {courses.map(({ area, courses: list }) => (
                    <div key={area.id}>
                      <h3 className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{area.name}</h3>
                      <ul className="mt-2 divide-y divide-slate-100">
                        {list.map((c) => (
                          <li key={c.title}>
                            <Link
                              href={`/courses?area=${area.id}&country=${d.code}`}
                              className="group flex items-center justify-between gap-3 py-2.5 text-[15px] text-slate-800 hover:text-[#0a7fb3]"
                            >
                              <span>
                                <span className="text-slate-500">{c.award}</span> {c.title}
                              </span>
                              <Icon d={ARROW} className="w-4 h-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#0a7fb3]" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <CloudButton href={`/courses?country=${d.code}`} size="sm" className="mt-8">
                  Open the course finder
                </CloudButton>
              </Section>
            )}

            {news.length > 0 && (
              <Section id="news" title={`${d.name} news`} icon={ICONS.news} i={n++}>
                <ul className="divide-y divide-slate-100 border-y border-slate-100">
                  {news.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/blog/${p.slug}`} className="group flex items-start justify-between gap-4 py-4">
                        <span>
                          <span className="block text-xs text-slate-500">
                            {p.topic} · <time dateTime={p.date}>{formatPostDate(p.date)}</time>
                          </span>
                          <span className="mt-1 block text-[17px] leading-snug tracking-tight text-slate-900 group-hover:text-[#0a7fb3]">{p.title}</span>
                        </span>
                        <Icon d={ARROW} className="mt-5 w-4 h-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#0a7fb3]" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            <Section id="sources" title="Sources" icon={ICONS.link} i={n++}>
              <ul className="space-y-2 text-[15px]">
                {d.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-[#0a7fb3] underline-offset-4 hover:underline">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm leading-relaxed text-slate-500">
                Figures last checked on {formatChecked(d.checked)}. Fees, funds and rules change often, and tuition varies by university and
                course. Always confirm on the official source, or with a Studwise counsellor, before you apply or pay.
              </p>
            </Section>
          </div>
        </div>

        {/* ---------------- Other destinations ---------------- */}
        <section aria-labelledby="other-heading" className="mt-20 sm:mt-28">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
            <h2 id="other-heading" className="text-2xl sm:text-3xl tracking-[-0.03em] text-slate-900">
              Explore other destinations
            </h2>
            <Link href="/study-destinations" className="inline-flex items-center gap-2 text-sm text-slate-700 hover:text-[#0a7fb3]">
              All destinations
              <Icon d={ARROW} className="w-4 h-4" />
            </Link>
          </div>
          <ul className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/study-destinations/${o.slug}`}
                  className="group flex items-center gap-3 rounded-2xl bg-white p-3 sm:p-4 ring-1 ring-slate-900/[0.06] hover:ring-[#009cd9]/50"
                >
                  <Flag code={o.code} className="w-9 h-6 rounded" sizes="36px" />
                  <span className="min-w-0 truncate text-[15px] text-slate-900 group-hover:text-[#0a7fb3]">{o.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-20 sm:mt-28">
          <BlogCta />
        </div>
      </div>
    </div>
  );
}
