/* ==========================================================================
   Content from the CMS, shaped for the website's components
   ==========================================================================
   Server-only. Pages call these and pass the results down as props, so
   client components never import Sanity code. Results are cached by Next.js
   and refreshed by the Sanity webhook (app/api/revalidate).
   ========================================================================== */

import "server-only";
import { cache } from "react";
import { TOPIC_COVER } from "@/data/blogShared";
import type { PostSummary, Topic } from "@/data/blogShared";
import { tableOfContents } from "@/data/blog";
import type { BodyItem, Post, Source } from "@/data/blog";
import type { Opening } from "@/data/careers";
import { fallbackContactDetails, withLinks } from "@/data/contact";
import type { Contact, ContactDetails } from "@/data/contact";
import type { SpotlightStudent } from "@/data/studentSpotlight";
import type { Testimonial, University } from "@/data/testimonials";
import { sanityFetch } from "./lib/fetch";
import { hotspotPosition, imageUrl } from "./lib/image";
import type { SanityImage } from "./lib/image";
import { CONTACT_QUERY, OPENINGS_QUERY, POST_QUERY, POST_SUMMARIES_QUERY, SPOTLIGHT_QUERY, TESTIMONIALS_QUERY } from "./queries";

/* ---------------- Testimonials ---------------- */

type TestimonialRow = Omit<Testimonial, "photo" | "focus" | "university"> & {
  photo: SanityImage;
  university: University | null;
};

/** Every testimonial, in the order set in the studio */
export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  const rows = await sanityFetch<TestimonialRow[]>({ query: TESTIMONIALS_QUERY, tags: ["testimonial"] });
  return rows.flatMap((row) => {
    const photo = imageUrl(row.photo);
    if (!photo || !row.university) return [];
    return [
      {
        ...row,
        level: row.level ?? undefined,
        highlight: row.highlight ?? undefined,
        university: { ...row.university, logo: row.university.logo ?? undefined },
        photo,
        focus: hotspotPosition(row.photo),
      },
    ];
  });
});

/* ---------------- Student spotlight ---------------- */

type SpotlightRow = Omit<SpotlightStudent, "photo" | "focus" | "country" | "course" | "university"> & {
  photo: SanityImage;
  country: string | null;
  course: string | null;
  university: string | null;
};

/** The homepage spotlight students, in the order set in the studio */
export const getSpotlightStudents = cache(async (): Promise<SpotlightStudent[]> => {
  const rows = await sanityFetch<SpotlightRow[]>({ query: SPOTLIGHT_QUERY, tags: ["spotlight"] });
  return rows.flatMap((row) => {
    const photo = imageUrl(row.photo);
    if (!photo) return [];
    return [
      {
        ...row,
        photo,
        focus: hotspotPosition(row.photo),
        country: row.country ?? undefined,
        course: row.course ?? undefined,
        university: row.university ?? undefined,
      },
    ];
  });
});

/* ---------------- Blog ---------------- */

type PostSummaryRow = {
  slug: string;
  title: string;
  dek: string | null;
  excerpt: string;
  date: string;
  topic: Topic;
  kicker: string;
  coverImage: SanityImage;
  words: number | null;
  headingText: string[] | null;
};

const toSummary = (row: PostSummaryRow): PostSummary => ({
  slug: row.slug,
  title: row.title,
  excerpt: row.excerpt,
  date: row.date,
  minutes: Math.max(1, Math.round((row.words ?? 0) / 220)),
  topic: row.topic,
  kicker: row.kicker,
  image: imageUrl(row.coverImage),
  ...(TOPIC_COVER[row.topic] ?? TOPIC_COVER.Guides),
  search: [row.title, row.dek ?? "", row.excerpt, row.kicker, row.topic, ...(row.headingText ?? [])].join(" ").toLowerCase(),
});

/** Every post, newest first, without the article bodies */
export const getPostSummaries = cache(async (): Promise<PostSummary[]> => {
  const rows = await sanityFetch<PostSummaryRow[]>({ query: POST_SUMMARIES_QUERY, tags: ["post"] });
  return rows.map(toSummary);
});

/** One post with its body, or null if there is no such post */
export const getPost = cache(async (slug: string): Promise<Post | null> => {
  const row = await sanityFetch<(PostSummaryRow & { body: BodyItem[] | null; sources: Source[] }) | null>({
    query: POST_QUERY,
    params: { slug },
    tags: ["post"],
  });
  if (!row) return null;
  const body = row.body ?? [];
  return { ...toSummary(row), dek: row.dek, body, sources: row.sources, headings: tableOfContents(body) };
});

/* ---------------- Careers ---------------- */

/** Roles accepting applications, in the order set in the studio */
export const getOpenings = cache(() => sanityFetch<Opening[]>({ query: OPENINGS_QUERY, tags: ["jobOpening"] }));

/* ---------------- Contact details ---------------- */

/** Phone numbers, emails, offices and FAQs. A field left empty in the
    studio (or a missing document) falls back to data/contact.ts, so the
    header and call buttons always have a number. */
export const getContact = cache(async (): Promise<Contact> => {
  const row = await sanityFetch<Partial<Record<keyof ContactDetails, unknown>> | null>({ query: CONTACT_QUERY, tags: ["contact"] });
  const pick = <K extends keyof ContactDetails>(key: K): ContactDetails[K] => {
    const value = row?.[key];
    const filled = Array.isArray(value) ? value.length > 0 : typeof value === "string" && value.trim() !== "";
    return filled ? (value as ContactDetails[K]) : fallbackContactDetails[key];
  };
  return withLinks({
    phones: pick("phones"),
    emails: pick("emails"),
    whatsapp: pick("whatsapp"),
    notifyEmail: pick("notifyEmail"),
    offices: pick("offices").map((o) => ({ ...o, address: o.address ?? undefined, mapQuery: o.mapQuery ?? undefined })),
    faqs: pick("faqs"),
  });
});
