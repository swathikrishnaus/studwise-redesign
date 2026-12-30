import "server-only";
import type { QueryParams } from "next-sanity";
import { client } from "./client";

/** Cache tags, one per content type. The Sanity webhook
    (app/api/revalidate) clears a tag when a document of that type changes. */
export type ContentTag = "testimonial" | "spotlight" | "post" | "jobOpening" | "contact";

/** A safety net if the webhook is missing or fails: cached content is
    refreshed at least this often (seconds) */
const REVALIDATE = 600;

export function sanityFetch<T>({ query, params = {}, tags }: { query: string; params?: QueryParams; tags: ContentTag[] }) {
  return client.fetch<T>(query, params, { next: { revalidate: REVALIDATE, tags } });
}
