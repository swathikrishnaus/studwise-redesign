import type { Metadata } from "next";
import HeroHeader from "@/components/hero/HeroHeader";
import { Eyebrow, gutter } from "@/components/shared/PageKit";
import BlogIndex from "@/components/blog/BlogIndex";
import BlogCta from "@/components/blog/BlogCta";
import LatestUpdates from "@/components/blog/LatestUpdates";
import { getPostSummaries } from "@/sanity/content";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Study abroad news and guides from Studwise: visa and policy updates, destinations, IELTS and admissions, and how to choose the right consultant.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const postSummaries = await getPostSummaries();
  // The newest four news posts lead the page; they stay in the article list too
  const updates = postSummaries.filter((p) => p.topic === "News & Updates").slice(0, 4);

  return (
    <div className="bg-[#F1F5F9]">
      <HeroHeader />

      <div className={`${gutter} pb-16 sm:pb-20 lg:pb-24`}>
        {/* Masthead */}
        <header className="relative overflow-hidden rounded-3xl bg-white ring-1 ring-slate-900/5 px-6 pt-12 pb-10 sm:px-10 sm:pt-16 lg:px-14 lg:pt-20 lg:pb-14">
          <div className="grid lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <Eyebrow>The Studwise Journal</Eyebrow>
              <h1 className="banner-title mt-6 text-slate-900">
                Study abroad,
                <span className="block text-[#0a7fb3]">explained.</span>
              </h1>
            </div>
            <div className="lg:col-span-4 lg:pb-3">
              <p className="body-lead text-slate-600">
                The latest study abroad news, destination guides, visa updates and admissions advice from the Studwise counselling team.
              </p>
            </div>
          </div>
        </header>

        {updates.length > 0 && (
          <div className="mt-6 sm:mt-8">
            <LatestUpdates posts={updates} />
          </div>
        )}

        <div className={updates.length > 0 ? "mt-14 sm:mt-20" : "mt-6 sm:mt-8"}>
          <BlogIndex posts={postSummaries} featured={updates.map((p) => p.slug)} />
        </div>

        <div className="mt-20 sm:mt-28">
          <BlogCta />
        </div>
      </div>
    </div>
  );
}
