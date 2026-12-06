import type { Metadata } from "next";
import Link from "next/link";
import HeroHeader from "@/components/hero/HeroHeader";
import CourseFinder from "@/components/courses/CourseFinder";
import SoftCloud, { CLOUD_PUFF } from "@/components/hero/SoftCloud";
import CloudButton from "@/components/ui/CloudButton";
import { Eyebrow, Icon, StatCards, gutter } from "@/components/shared/PageKit";
import { courseAreas, courseCount, courseCountries } from "@/data/courses";
import { serviceMenu } from "@/data/navigation";
import { destinations } from "@/data/destinations";

export const metadata: Metadata = {
  title: "Global Course Finder",
  description:
    "Find your perfect Master's degree abroad. Explore MBA, MSc and MA programs, including conversion courses for BCom, BCA, BA and BTech graduates, across the UK, Europe and Asia.",
  alternates: { canonical: "/courses" },
};

const ICONS = {
  cap: "M12 14l9-5-9-5-9 5 9 5zm0 0v6m-6.5-9.4V16c0 1.1 2.9 3 6.5 3s6.5-1.9 6.5-3v-5.4",
  grid: "M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-9-9h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z",
};
const ARROW = "M5 12h14m-6-6 6 6-6 6";

/** The services that take a student from choosing a course to applying */
const NEXT_STEPS = ["/services/career-counselling", "/services/university-registration", "/services/scholarship-assistance"].map(
  (href) => serviceMenu.flatMap((g) => g.items).find((s) => s.href === href)!,
);

export default function CoursesPage() {
  return (
    <div className="bg-[#F1F5F9]">
      <HeroHeader />

      <div className={`${gutter} pb-16 sm:pb-20 lg:pb-24`}>
        {/* ---------------- Masthead ---------------- */}
        <header className="rounded-3xl bg-white ring-1 ring-slate-900/5 px-6 pt-12 pb-8 sm:px-10 sm:pt-16 sm:pb-10 lg:px-14 lg:pt-20 lg:pb-14">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-7">
              <Eyebrow>Global Course Finder</Eyebrow>
              <h1 className="banner-title mt-6 text-slate-900">
                Find your perfect <span className="text-[#0a7fb3]">Master&apos;s degree abroad</span>
              </h1>
            </div>
            <div className="lg:col-span-5 lg:pb-2">
              <p className="body-lead text-slate-600">
                Your Bachelor&apos;s degree doesn&apos;t limit your dreams! Universities across Europe, the UK and Asia offer flexible
                programs and conversion courses that let you switch your career path.
              </p>
              <p className="mt-4 body-text text-slate-500">
                Whether you studied BCom, BCA, BA or BTech in Kerala, explore top Master&apos;s programs tailored to your ambitions across
                the best global destinations.
              </p>
            </div>
          </div>
          <StatCards
            size="sm"
            className="mt-10 sm:mt-14 grid-cols-3 gap-2 sm:gap-3 lg:max-w-3xl"
            items={[
              { value: String(courseCount), label: "Master's programs", icon: ICONS.cap },
              { value: String(courseAreas.length), label: "Study areas", icon: ICONS.grid },
              { value: String(courseCountries.length), label: "Countries", icon: ICONS.globe },
            ]}
          />
        </header>

        <div className="mt-14 sm:mt-20">
          <CourseFinder guides={Object.fromEntries(destinations.map((d) => [d.code, d.slug]))} />
        </div>

        {/* ---------------- Call to action ---------------- */}
        <section
          aria-labelledby="courses-cta-heading"
          className="relative isolate overflow-hidden mt-20 sm:mt-28 rounded-3xl bg-gradient-to-br from-[#0aa6e3] via-[#009cd9] to-[#0a7fb3] text-white px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-20"
        >
          <div className="absolute -top-32 -left-24 -z-10 w-[520px] h-[520px] rounded-full bg-white/20 blur-[110px]" aria-hidden="true" />
          <div className="absolute -right-16 -bottom-10 -z-10 w-[380px] sm:w-[560px] opacity-30" aria-hidden="true">
            <SoftCloud shape={CLOUD_PUFF} seed={41} className="w-full h-auto" />
          </div>
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-7">
              <Eyebrow tone="light">Not sure yet?</Eyebrow>
              <h2 id="courses-cta-heading" className="section-title mt-5">
                Confused about which course to choose?
              </h2>
              <p className="mt-5 max-w-lg body-lead text-white/85">
                Don&apos;t worry! Our experts at Studwise are here to map your profile to the perfect global university and course.
              </p>
            </div>
            <div className="lg:col-span-5 flex lg:justify-end">
              {/* AdvisorDialog opens on this anchor */}
              <CloudButton href="#consultation-panel" variant="white" size="lg">
                Book your free consultation
              </CloudButton>
            </div>
          </div>
          <ul className="mt-12 grid sm:grid-cols-3 gap-px overflow-hidden rounded-2xl bg-white/20">
            {NEXT_STEPS.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="group flex h-full items-start gap-4 bg-[#0a95cf]/60 p-5 sm:p-6 transition-colors hover:bg-[#0a95cf]/30">
                  <span className="grid place-items-center shrink-0 w-10 h-10 rounded-xl bg-white/15">
                    <Icon d={s.icon} className="w-5 h-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 text-[17px] tracking-tight">
                      {s.label}
                      <Icon d={ARROW} className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                    <span className="mt-1 block text-sm leading-snug text-white/75">{s.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
