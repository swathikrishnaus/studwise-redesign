/* The old WordPress site served articles at the site root (/<slug>/).
   next.config.ts redirects these to /blog/<slug>. Only the articles that
   existed on WordPress need listing; posts written in the CMS never lived
   at the root. */
export const legacyBlogSlugs = [
  "ielts-scores-to-study-in-new-ealand",
  "best-courses-to-study-in-ireland",
  "australia-study-visa-2023",
  "study-in-france",
  "new-rule-on-dependent-visa-uk",
  "study-in-canada",
  "best-study-abroad-consultants-in-kerala",
  "study-in-uk-without-ielts",
  "best-places-to-study-abroad-in-europe",
  "best-study-abroad-consultants-in-malappuram",
  "benefits-of-studying-abroad",
];
