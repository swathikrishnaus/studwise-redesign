import type { Metadata } from "next";
import HeroHeader from "@/components/hero/HeroHeader";
import BlogCta from "@/components/blog/BlogCta";
import DestinationExplorer from "@/components/destinations/DestinationExplorer";
import CloudButton from "@/components/ui/CloudButton";
import { Eyebrow, StatCards, gutter } from "@/components/shared/PageKit";
import { destinationCards, destinations } from "@/data/destinations";

export const metadata: Metadata = {
  title: "Study Destinations",
  description:
    "Compare study abroad destinations for Indian students: intakes, visa rules, tuition, living costs, part-time work and post-study work in the UK, Ireland, Europe, Canada, Australia and more.",
  alternates: { canonical: "/study-destinations" },
};

const ICONS = {
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-9-9h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z",
  book: "M12 6.5C10.5 5.3 8.4 4.5 6 4.5c-1.1 0-2.1.2-3 .5v14c.9-.3 1.9-.5 3-.5 2.4 0 4.5.8 6 2m0-14c1.5-1.2 3.6-2 6-2 1.1 0 2.1.2 3 .5v14c-.9-.3-1.9-.5-3-.5-2.4 0-4.5.8-6 2m0-14v14",
  check: "M5 12.5l4.5 4.5L19 7.5",
};

/** The most recent "last checked" date across every destination */
const latest = destinations.reduce((a, d) => (d.checked > a ? d.checked : a), "");
const checkedMonth = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric" }).format(new Date(`${latest}T00:00:00`));

export default function StudyDestinationsPage() {
  return (
    <div className="bg-[#F1F5F9]">
      <HeroHeader />

      <div className={`${gutter} pb-16 sm:pb-20 lg:pb-24`}>
        <header className="rounded-3xl bg-white ring-1 ring-slate-900/5 px-6 pt-12 pb-8 sm:px-10 sm:pt-16 sm:pb-10 lg:px-14 lg:pt-20 lg:pb-14">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-7">
              <Eyebrow>Study destinations</Eyebrow>
              <h1 className="banner-title mt-6 text-slate-900">
                Where will you <span className="text-[#0a7fb3]">study next?</span>
              </h1>
            </div>
            <div className="lg:col-span-5 lg:pb-2">
              <p className="body-lead text-slate-600">
                Intakes, visa rules, tuition, living costs and work rights for every country we send students to, side by side.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <CloudButton href="/courses">Find a course</CloudButton>
              </div>
            </div>
          </div>
          <StatCards
            size="sm"
            className="mt-10 sm:mt-14 grid-cols-3 gap-2 sm:gap-3 lg:max-w-3xl"
            items={[
              { value: String(destinations.length), label: "Destinations", icon: ICONS.globe },
              { value: String(destinations.filter((d) => d.guide).length), label: "Full country guides", icon: ICONS.book },
              { value: checkedMonth, label: "Figures last checked", icon: ICONS.check },
            ]}
          />
        </header>

        <section aria-label="Destinations" className="mt-14 sm:mt-20">
          <DestinationExplorer destinations={destinationCards} />
          <p className="mt-6 text-sm text-slate-500">
            Tuition and living costs are typical yearly ranges for international students and vary by university, course and city.
          </p>
        </section>

        <div className="mt-20 sm:mt-28">
          <BlogCta />
        </div>
      </div>
    </div>
  );
}
