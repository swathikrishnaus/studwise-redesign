/* ==========================================================================
   Blog — the Studwise Journal
   ==========================================================================
   Articles are written in the CMS (studwise.in/studio → Blog posts) and
   fetched by getPostSummaries() / getPost() in sanity/content.ts. The body
   is Portable Text: paragraphs, headings, lists, bold, italic, links and
   images, rendered by components/blog/ArticleBody.tsx. Each post sets a
   topic and a cover word; the cover colours and icon follow the topic.
   ========================================================================== */

import type { PortableTextBlock } from "next-sanity";
import { slugify } from "@/utils/helpers";
import type { PostSummary } from "./blogShared";

export { TOPICS, formatPostDate } from "./blogShared";
export type { CoverIcon, PostSummary, Topic } from "./blogShared";

export type Source = { label: string; url: string };

/** An image placed in an article */
export type BodyImage = {
  _type: "image";
  _key: string;
  alt?: string;
  caption?: string;
  url: string;
  width: number;
  height: number;
};

export type BodyItem = PortableTextBlock | BodyImage;

export type Heading = { id: string; text: string; level: 2 | 3 };

export type Post = PostSummary & {
  dek: string | null;
  body: BodyItem[];
  sources: Source[];
  headings: Heading[];
};

const HEADING_STYLES = ["h2", "h3", "h4"];

const isBlock = (item: BodyItem): item is PortableTextBlock => item._type === "block";

/** A block's text without formatting */
export const blockText = (block: PortableTextBlock) =>
  block.children.map((child) => ("text" in child ? String(child.text) : "")).join("");

/** An id for every heading, unique within its post, keyed by block */
export function headingIds(body: BodyItem[]): Map<string, string> {
  const used = new Map<string, number>();
  const ids = new Map<string, string>();
  for (const item of body) {
    if (!isBlock(item) || !HEADING_STYLES.includes(item.style ?? "")) continue;
    const base = slugify(blockText(item)) || "section";
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    ids.set(item._key!, n ? `${base}-${n + 1}` : base);
  }
  return ids;
}

/** The h2 and h3 headings, for the table of contents */
export function tableOfContents(body: BodyItem[]): Heading[] {
  const ids = headingIds(body);
  return body.flatMap((item) =>
    isBlock(item) && (item.style === "h2" || item.style === "h3")
      ? [{ id: ids.get(item._key!)!, text: blockText(item), level: item.style === "h2" ? (2 as const) : (3 as const) }]
      : []
  );
}

/** Up to three other posts, same topic first */
export function relatedPosts(post: PostSummary, all: PostSummary[], count = 3) {
  const others = all.filter((p) => p.slug !== post.slug);
  return [...others.filter((p) => p.topic === post.topic), ...others.filter((p) => p.topic !== post.topic)].slice(0, count);
}
