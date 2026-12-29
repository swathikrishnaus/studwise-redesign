/* ==========================================================================
   Sanity connection settings
   ==========================================================================
   Read from .env.local (see .env.example). The project ID and dataset are
   public values: they appear in every image URL, so they are safe in the
   browser. Tokens are not, and live in lib/writeClient.ts only.
   ========================================================================== */

export const projectId = required(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID, "NEXT_PUBLIC_SANITY_PROJECT_ID");

export const dataset = required(process.env.NEXT_PUBLIC_SANITY_DATASET, "NEXT_PUBLIC_SANITY_DATASET");

/** The Sanity API date this code was written against. Bump it deliberately,
    after reading the API changelog, never automatically. */
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-12-01";

function required(value: string | undefined, name: string): string {
  if (!value) throw new Error(`Missing environment variable ${name}. Copy .env.example to .env.local and fill it in.`);
  return value;
}
