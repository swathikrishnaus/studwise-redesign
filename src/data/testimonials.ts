/* ==========================================================================
   Testimonials — types and page copy
   ==========================================================================
   The reviews themselves are managed in the CMS (studwise.in/studio →
   Testimonials) and fetched by getTestimonials() in sanity/content.ts.
   ========================================================================== */

export type University = {
  /** Short name for small cards, e.g. "ARU" */
  short: string;
  name: string;
  country: string;
  logo?: string;
};

export type Testimonial = {
  slug: string;
  name: string;
  university: University;
  course: string;
  level?: string;
  quote: string;
  /** Photo URL, with the editor's crop applied */
  photo: string;
  /** CSS object-position from the photo's hotspot, keeping the student in frame */
  focus: string;
  /** Shown in the homepage carousel */
  showOnHomepage: boolean;
  /** Shown in the featured section of the testimonials page */
  featured: boolean;
  /** Exact phrase from the quote to highlight in the featured section */
  highlight?: string;
};

export const testimonialsIntro = {
  eyebrow: "Testimonials",
  title: "Hear It from Our Students",
  text: "Collecting the trust and commitment of our happy students.",
};
