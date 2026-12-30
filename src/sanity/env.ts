/* ==========================================================================
   Sanity connection settings
   ==========================================================================
   Read from .env.local (see .env.example). Two projects:
   - "Studwise": the website's content (public dataset; admins and editors)
   - "Studwise Private": enquiries and job applications (private dataset;
     admins only)
   Project IDs and datasets are not secret (access is checked against each
   person's login), so the studio may use them in the browser. Tokens are
   secret and live in lib/privateWriteClient.ts only.
   ========================================================================== */

export const projectId = required(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID, "NEXT_PUBLIC_SANITY_PROJECT_ID");

export const dataset = required(process.env.NEXT_PUBLIC_SANITY_DATASET, "NEXT_PUBLIC_SANITY_DATASET");

export const privateProjectId = required(process.env.NEXT_PUBLIC_SANITY_PRIVATE_PROJECT_ID, "NEXT_PUBLIC_SANITY_PRIVATE_PROJECT_ID");

export const privateDataset = required(process.env.NEXT_PUBLIC_SANITY_PRIVATE_DATASET, "NEXT_PUBLIC_SANITY_PRIVATE_DATASET");

/** The Sanity API date this code was written against. Bump it deliberately,
    after reading the API changelog, never automatically. */
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-12-01";

function required(value: string | undefined, name: string): string {
  if (!value) throw new Error(`Missing environment variable ${name}. Copy .env.example to .env.local and fill it in.`);
  return value;
}
