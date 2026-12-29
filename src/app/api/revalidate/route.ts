/* ==========================================================================
   POST /api/revalidate — called by a Sanity webhook on every publish
   ==========================================================================
   Pages are cached; this tells Next.js which content changed so the next
   visitor gets the new version. The webhook signs each call with
   SANITY_REVALIDATE_SECRET; unsigned calls are refused. Setup steps are in
   docs/CMS.md.
   ========================================================================== */

import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import type { ContentTag } from "@/sanity/lib/fetch";

/** Which cached content each document type appears in */
const TAGS: Record<string, ContentTag[]> = {
  testimonial: ["testimonial"],
  // University names and logos are shown on testimonials
  university: ["testimonial"],
  studentSpotlight: ["spotlight"],
  post: ["post"],
  jobOpening: ["jobOpening"],
  contactDetails: ["contact"],
};

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return new Response("SANITY_REVALIDATE_SECRET is not set", { status: 500 });

  try {
    // The `true` waits until the change is readable from the API
    const { isValidSignature, body } = await parseBody<{ _type?: string }>(request, secret, true);
    if (!isValidSignature) return new Response("Invalid signature", { status: 401 });

    const tags = TAGS[body?._type ?? ""] ?? [];
    // expire: 0 — the next visitor waits for fresh content instead of seeing
    // the old version once, so editors see their change on the first reload
    for (const tag of tags) revalidateTag(tag, { expire: 0 });

    return Response.json({ revalidated: tags, now: Date.now() });
  } catch (error) {
    console.error("[revalidate]", error);
    return new Response("Could not revalidate", { status: 500 });
  }
}
