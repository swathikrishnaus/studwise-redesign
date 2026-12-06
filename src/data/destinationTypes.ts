/* ==========================================================================
   Study destinations — types
   ==========================================================================
   The data lives in data/destinations.ts. Kept apart so client components
   can import the types without the whole guide.
   ========================================================================== */

export const REGIONS = ["UK & Ireland", "Europe", "North America", "Australia & NZ", "Asia & Middle East"] as const;
export type Region = (typeof REGIONS)[number];

export type Fact = { label: string; value: string };
export type RuleChange = { date: string; text: string };
export type Source = { label: string; url: string };

/** The five figures every destination shows on its card and in the compare table */
export type Glance = { intakes: string; tuition: string; living: string; work: string; postStudy: string };

export type Destination = {
  slug: string;
  /** ISO 3166 code, matching /public/flags/{code}.svg and the course finder */
  code: string;
  name: string;
  /** The name after "Study in" or "in", where it differs ("the UK") */
  inName?: string;
  /** Short name, as used for the cover word on the blog's news posts ("UK") */
  short: string;
  region: Region;
  /** One or two sentences for the card and the page banner */
  summary: string;
  glance: Glance;
  /** The full guide; destinations without one show the glance and highlights only */
  guide?: {
    intakes: string[];
    deadlines: string[];
    visa: Fact[];
    documents: string[];
    costs: Fact[];
    work: Fact[];
    english: string[];
    scholarships: string[];
  };
  highlights?: string[];
  /** Newest first */
  changes: RuleChange[];
  sources: Source[];
  /** When the figures were last checked against the sources (YYYY-MM-DD) */
  checked: string;
};

/** The card's summary fields, so the client grid never loads the full guides */
export type DestinationCard = Pick<Destination, "slug" | "code" | "name" | "region" | "summary" | "glance"> & { full: boolean };
