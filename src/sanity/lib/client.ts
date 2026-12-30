import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "../env";

/** Reads published content. Next.js caches the results (lib/fetch.ts), so
    the API CDN is skipped: each fetch should see the latest publish. */
export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  perspective: "published",
});
