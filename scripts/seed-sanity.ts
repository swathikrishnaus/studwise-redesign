/* ==========================================================================
   Seed the CMS with the content that used to be hard-coded
   ==========================================================================
   Run once, after creating the Sanity project:

     npm run seed

   (which runs: sanity exec scripts/seed-sanity.ts --with-user-token)

   It uploads the photos and logos from public/ and creates the
   universities, testimonials, student spotlights, blog posts, job openings
   and the contact details (only if they don't exist yet: they're never
   overwritten). Enquiries and applications live in the separate "Studwise
   Private" project and are never seeded. Every document
   has a fixed ID, so running it again overwrites the same documents rather
   than making copies. Careful: that also overwrites edits made in the
   studio since, so only re-run it on a fresh or test dataset.
   ========================================================================== */

import { createReadStream } from "node:fs";
import { basename, join } from "node:path";
import { randomUUID } from "node:crypto";
import { getCliClient } from "sanity/cli";
import { LexoRank } from "lexorank";
import { UNI, testimonials } from "./seed-data/testimonials";
import { openings } from "./seed-data/careers";
import { spotlightStudents } from "./seed-data/studentSpotlight";
import posts from "./seed-data/posts.json";
import news from "./seed-data/news.json";
import { fallbackContactDetails } from "../src/data/contact";

const client = getCliClient({ apiVersion: "2026-12-01" });
const PUBLIC = join(process.cwd(), "public");

const key = () => randomUUID().replace(/-/g, "").slice(0, 12);

/* ---------------- Images ---------------- */

const uploaded = new Map<string, string>();

/** Uploads a file from public/ (once) and returns its asset ID. Sanity
    stores identical files only once, so re-runs don't duplicate images. */
async function upload(publicPath: string) {
  const cached = uploaded.get(publicPath);
  if (cached) return cached;
  const asset = await client.assets.upload("image", createReadStream(join(PUBLIC, publicPath)), {
    filename: basename(publicPath),
  });
  uploaded.set(publicPath, asset._id);
  return asset._id;
}

/** "50% 30%" → a hotspot centred there */
function hotspot(focus: string) {
  const [x, y] = focus.split(" ").map((v) => parseFloat(v) / 100);
  return {
    hotspot: { _type: "sanity.imageHotspot", x, y, width: 0.4, height: 0.4 },
    crop: { _type: "sanity.imageCrop", top: 0, bottom: 0, left: 0, right: 0 },
  };
}

/** Drag-and-drop order values for the orderable lists, in array order */
function ranks(count: number) {
  let rank = LexoRank.middle();
  return Array.from({ length: count }, () => (rank = rank.genNext()).toString());
}

/* ---------------- HTML → Portable Text ---------------- */

type Block = { type: "p" | "h2" | "h3" | "h4"; html: string } | { type: "ul" | "ol"; items: string[] };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'" };
const decode = (s: string) =>
  s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e: string) => {
    if (ENTITIES[e]) return ENTITIES[e];
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return m;
  });

/** One block of the old HTML (only <strong>, <b>, <em>, <i>, <a>, <br>) as a
    Portable Text block */
function toBlock(html: string, style: string, listItem?: "bullet" | "number") {
  const children: { _type: "span"; _key: string; text: string; marks: string[] }[] = [];
  const markDefs: { _type: "link"; _key: string; href: string }[] = [];
  const marks: string[] = [];
  const TAG = /<(\/?)(strong|b|em|i|a|br)\b([^>]*)>/gi;
  let last = 0;
  const pushText = (raw: string) => {
    const text = decode(raw);
    if (text) children.push({ _type: "span", _key: key(), text, marks: [...marks] });
  };
  for (const m of html.matchAll(TAG)) {
    pushText(html.slice(last, m.index));
    last = m.index! + m[0].length;
    const [, closing, tag, attrs] = m;
    const name = tag.toLowerCase();
    if (name === "br") {
      pushText("\n");
      continue;
    }
    const mark = name === "b" || name === "strong" ? "strong" : name === "i" || name === "em" ? "em" : "link";
    if (closing) {
      // Remove the most recent mark of this kind
      const at = marks.findLastIndex((k) => (mark === "link" ? markDefs.some((d) => d._key === k) : k === mark));
      if (at >= 0) marks.splice(at, 1);
    } else if (mark === "link") {
      const href = decode(/href="([^"]*)"/.exec(attrs)?.[1] ?? "");
      const def = { _type: "link" as const, _key: key(), href };
      markDefs.push(def);
      marks.push(def._key);
    } else {
      marks.push(mark);
    }
  }
  pushText(html.slice(last));
  if (!children.length) children.push({ _type: "span", _key: key(), text: "", marks: [] });
  return { _type: "block", _key: key(), style, markDefs, children, ...(listItem && { listItem, level: 1 }) };
}

function toPortableText(blocks: Block[]) {
  return blocks.flatMap((b) =>
    "items" in b
      ? b.items.map((item) => toBlock(item, "normal", b.type === "ul" ? "bullet" : "number"))
      : [toBlock(b.html, b.type === "p" ? "normal" : b.type)]
  );
}

/* ---------------- Content ---------------- */

/** Topic and cover word for the posts imported from WordPress (news posts
    set their own cover word, and are all "News & Updates") */
const POST_CARDS: Record<string, { topic: string; kicker: string }> = {
  "ielts-scores-to-study-in-new-ealand": { topic: "Tests & Admissions", kicker: "New Zealand" },
  "best-courses-to-study-in-ireland": { topic: "Destinations", kicker: "Ireland" },
  "australia-study-visa-2023": { topic: "Visas", kicker: "Australia" },
  "study-in-france": { topic: "Destinations", kicker: "France" },
  "new-rule-on-dependent-visa-uk": { topic: "Visas", kicker: "UK" },
  "study-in-canada": { topic: "Destinations", kicker: "Canada" },
  "best-study-abroad-consultants-in-kerala": { topic: "Guides", kicker: "Kerala" },
  "study-in-uk-without-ielts": { topic: "Tests & Admissions", kicker: "UK" },
  "best-places-to-study-abroad-in-europe": { topic: "Destinations", kicker: "Europe" },
  "best-study-abroad-consultants-in-malappuram": { topic: "Guides", kicker: "Malappuram" },
  "benefits-of-studying-abroad": { topic: "Guides", kicker: "Abroad" },
};

type RawPost = {
  slug: string;
  title: string;
  dek: string | null;
  date: string;
  excerpt: string;
  kicker?: string;
  blocks: Block[];
  sources?: { label: string; url: string }[];
};

async function seed() {
  const tx = client.transaction();

  // Universities
  for (const [id, u] of Object.entries(UNI)) {
    tx.createOrReplace({
      _id: `university-${id}`,
      _type: "university",
      name: u.name,
      short: u.short,
      country: u.country,
      ...("logo" in u && u.logo && { logo: { _type: "image", asset: { _type: "reference", _ref: await upload(u.logo) } } }),
    });
  }
  const uniId = (name: string) => `university-${Object.entries(UNI).find(([, u]) => u.name === name)![0]}`;
  console.log(`✓ ${Object.keys(UNI).length} universities`);

  // Testimonials. The two featured stories were shown Maria first, so she
  // moves up next to Ardra.
  const ordered = [...testimonials];
  const maria = ordered.findIndex((t) => t.slug === "maria");
  const ardra = ordered.findIndex((t) => t.slug === "ardra-ashok");
  if (maria > ardra) ordered.splice(ardra, 0, ...ordered.splice(maria, 1));
  const testimonialRanks = ranks(ordered.length);
  for (const [i, t] of ordered.entries()) {
    tx.createOrReplace({
      _id: `testimonial-${t.slug}`,
      _type: "testimonial",
      orderRank: testimonialRanks[i],
      name: t.name,
      slug: { _type: "slug", current: t.slug },
      photo: { _type: "image", asset: { _type: "reference", _ref: await upload(t.photo) }, ...hotspot(t.focus) },
      university: { _type: "reference", _ref: uniId(t.university.name) },
      course: t.course,
      level: t.level,
      quote: t.quote,
      // Reviews that name another company stay off the homepage
      showOnHomepage: /studwise/i.test(t.quote),
      featured: Boolean(t.featured),
      ...(t.highlight && { highlight: t.highlight }),
    });
  }
  console.log(`✓ ${ordered.length} testimonials`);

  // Student spotlights
  const spotlightRanks = ranks(spotlightStudents.length);
  for (const [i, st] of spotlightStudents.entries()) {
    tx.createOrReplace({
      _id: `studentSpotlight-${st.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      _type: "studentSpotlight",
      orderRank: spotlightRanks[i],
      name: st.name,
      photo: { _type: "image", asset: { _type: "reference", _ref: await upload(st.photo) }, ...hotspot(st.focus) },
      alt: st.alt,
      caption: st.caption,
    });
  }
  console.log(`✓ ${spotlightStudents.length} student spotlights`);

  // Blog posts
  const allPosts = [...(posts as RawPost[]), ...(news as RawPost[])];
  for (const p of allPosts) {
    const card = POST_CARDS[p.slug] ?? { topic: "News & Updates", kicker: p.kicker! };
    tx.createOrReplace({
      _id: `post-${p.slug}`,
      _type: "post",
      title: p.title,
      slug: { _type: "slug", current: p.slug },
      publishedAt: p.date,
      ...(p.dek && { dek: p.dek }),
      excerpt: p.excerpt,
      body: toPortableText(p.blocks),
      ...(p.sources?.length && { sources: p.sources.map((s) => ({ _type: "source", _key: key(), ...s })) }),
      topic: card.topic,
      kicker: card.kicker,
    });
  }
  console.log(`✓ ${allPosts.length} blog posts`);

  // Job openings
  const openingRanks = ranks(openings.length);
  for (const [i, o] of openings.entries()) {
    tx.createOrReplace({
      _id: `jobOpening-${o.id}`,
      _type: "jobOpening",
      orderRank: openingRanks[i],
      isOpen: true,
      title: o.title,
      slug: { _type: "slug", current: o.id },
      team: o.team,
      location: o.location,
      type: o.type,
      summary: o.summary,
      responsibilities: o.responsibilities,
      requirements: o.requirements,
      askExperience: Boolean(o.askExperience),
    });
  }
  console.log(`✓ ${openings.length} job openings`);

  // Contact details: one document, created once and then edited in the studio
  tx.createIfNotExists(contactDetailsDoc());
  console.log("✓ contact details");

  await tx.commit();
  console.log("Done. Open /studio to see the content.");
}

/** The contact details as they were hard-coded (data/contact.ts) */
function contactDetailsDoc() {
  const { offices, faqs, ...contact } = fallbackContactDetails;
  return {
    _id: "contactDetails",
    _type: "contactDetails",
    ...contact,
    offices: offices.map((o) => ({ _type: "office", _key: key(), ...o })),
    faqs: faqs.map((f) => ({ _type: "faq", _key: key(), ...f })),
  };
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
