import Link from "next/link";
import { Icon } from "@/components/shared/PageKit";
import { formatPostDate } from "@/data/blogShared";
import type { PostSummary } from "@/data/blogShared";
import PostCover from "./PostCover";

const ARROW = "M5 12h14m-6-6 6 6-6 6";

/** The newest News & Updates posts: one featured, the next few as a list */
export default function LatestUpdates({ posts }: { posts: PostSummary[] }) {
  const [lead, ...rest] = posts;
  if (!lead) return null;

  return (
    <section aria-labelledby="updates-heading" className="rounded-3xl bg-white ring-1 ring-slate-900/5 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 px-3 pt-4 pb-5 sm:px-5 sm:pt-5 sm:pb-6">
        <h2 id="updates-heading" className="flex items-center gap-3 text-2xl sm:text-3xl tracking-[-0.03em] text-slate-900">
          <span className="relative flex w-2.5 h-2.5" aria-hidden="true">
            <span className="absolute inset-0 rounded-full bg-emerald-400/70 animate-ping motion-reduce:animate-none" />
            <span className="relative w-2.5 h-2.5 rounded-full bg-emerald-500" />
          </span>
          News &amp; updates
        </h2>
        <p className="text-sm text-slate-500">
          Visa and policy changes for students, last updated <time dateTime={lead.date}>{formatPostDate(lead.date)}</time>
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-3 sm:gap-4">
        {/* Latest */}
        <article className="group relative lg:col-span-7 flex flex-col rounded-2xl bg-slate-50 overflow-hidden">
          <div className="overflow-hidden">
            <PostCover {...lead} large scale={0.7} className="aspect-[16/9] sm:aspect-[2/1] transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
          </div>
          <div className="flex flex-1 flex-col p-5 sm:p-7">
            <p className="text-xs text-slate-500">
              <span className="text-[#0a7fb3]">{lead.kicker}</span>
              <span aria-hidden="true"> · </span>
              <time dateTime={lead.date}>{formatPostDate(lead.date)}</time>
            </p>
            <h3 className="mt-3 text-2xl sm:text-[1.75rem] leading-snug tracking-[-0.025em] text-slate-900 transition-colors group-hover:text-[#0a7fb3]">
              <Link
                href={`/blog/${lead.slug}`}
                className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-[#009cd9]"
              >
                {lead.title}
              </Link>
            </h3>
            <p className="mt-3 body-text text-slate-600 line-clamp-3">{lead.excerpt}</p>
          </div>
        </article>

        {/* The next few */}
        {rest.length > 0 && (
          <ol className="lg:col-span-5 flex flex-col divide-y divide-slate-100 rounded-2xl ring-1 ring-slate-900/[0.06]">
            {rest.map((p) => (
              <li key={p.slug} className="group relative flex flex-1 gap-4 p-5 sm:p-6">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-500">
                    <span className="text-[#0a7fb3]">{p.kicker}</span>
                    <span aria-hidden="true"> · </span>
                    <time dateTime={p.date}>{formatPostDate(p.date)}</time>
                  </p>
                  <h3 className="mt-2 text-lg sm:text-xl leading-snug tracking-[-0.02em] text-slate-900 transition-colors group-hover:text-[#0a7fb3]">
                    <Link
                      href={`/blog/${p.slug}`}
                      className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-[#009cd9]"
                    >
                      {p.title}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600 line-clamp-2">{p.excerpt}</p>
                </div>
                <span className="mt-6 grid place-items-center shrink-0 w-9 h-9 rounded-full bg-sky-50 text-[#0a7fb3] transition-colors group-hover:bg-[#009cd9] group-hover:text-white" aria-hidden="true">
                  <Icon d={ARROW} className="w-4 h-4" />
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
