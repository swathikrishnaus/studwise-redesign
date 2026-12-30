import Link from "next/link";
import PostCover from "./PostCover";
import CloudButton from "@/components/ui/CloudButton";
import { formatPostDate } from "@/data/blogShared";
import { getPostSummaries } from "@/sanity/content";

/** Homepage: the three newest articles, one per country so the covers
    differ, with a link to the full blog */
export default async function HomeBlog() {
  const latest = (await getPostSummaries()).filter((p, i, all) => all.findIndex((q) => q.kicker === p.kicker) === i).slice(0, 3);
  if (!latest.length) return null;

  return (
    <section aria-labelledby="home-blog-heading" className="bg-[#F1F5F9] pt-4 sm:pt-8 lg:pt-10 pb-14 sm:pb-24 lg:pb-32">
      <div className="max-w-[1728px] mx-auto px-3 sm:px-4 lg:px-6 xl:px-7">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 lg:gap-8">
          <div className="max-w-3xl">
            <p className="mb-6 text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#0a7fb3]">News &amp; guides</p>
            <h2 id="home-blog-heading" className="section-title text-slate-900">
              From the <span className="text-[#009cd9]">blog</span>
            </h2>
            <p className="mt-5 max-w-xl body-lead text-slate-600">
              The latest visa updates, destination guides and admissions advice from our counselling team.
            </p>
          </div>
          <CloudButton href="/blog" className="hidden lg:inline-flex mt-0">
            View all articles
          </CloudButton>
        </div>

        <ul className="mt-10 sm:mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
          {latest.map((p, i) => (
            <li key={p.slug} className={`group relative flex flex-col ${i === 2 ? "sm:max-lg:hidden" : ""}`}>
              <div className="overflow-hidden rounded-2xl">
                <PostCover {...p} className="aspect-[4/3] transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
              </div>
              <p className="mt-5 text-xs text-slate-500">
                <span className="text-[#0a7fb3]">{p.topic}</span>
                <span aria-hidden="true"> · </span>
                <time dateTime={p.date}>{formatPostDate(p.date)}</time>
              </p>
              <h3 className="mt-3 text-xl sm:text-[1.4rem] leading-snug tracking-[-0.02em] text-slate-900 transition-colors group-hover:text-[#0a7fb3]">
                <Link
                  href={`/blog/${p.slug}`}
                  className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-[#009cd9]"
                >
                  {p.title}
                </Link>
              </h3>
              <p className="mt-2 body-text text-slate-600 line-clamp-2">{p.excerpt}</p>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex justify-center lg:hidden">
          <CloudButton href="/blog" className="mt-0">
            View all articles
          </CloudButton>
        </div>
      </div>
    </section>
  );
}
