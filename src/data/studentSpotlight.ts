/* ==========================================================================
   Student Spotlight (components/spotlight/StudentSpotlight)
   ==========================================================================
   The students are managed in the CMS (studwise.in/studio → Student
   spotlights) and fetched by getSpotlightStudents() in sanity/content.ts.
   Country, course and university are optional: the section shows them once
   they are filled in, and leaves them out until then.
   ========================================================================== */

export type SpotlightStudent = {
  id: string;
  name: string;
  /** Photo URL, with the editor's crop applied */
  photo: string;
  /** object-position for the crop, keeping the face in frame */
  focus: string;
  alt: string;
  caption: string;
  country?: string;
  course?: string;
  university?: string;
};

export const spotlightIntro = {
  label: "Student spotlight",
  title: "Their World.",
  accent: "Their Next Chapter.",
  text: "Real students, new experiences, and futures taking shape around the world.",
};
