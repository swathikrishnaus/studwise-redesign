/* Seed data: the student spotlight as it was hard-coded before the CMS.
   Real photographs from public/images/students-abroad; only the first names
   (from the photo files) are confirmed, and the captions describe what each
   photo shows. Imported once by scripts/seed-sanity.ts; edit spotlights in
   the studio now. */

export type SeedSpotlightStudent = {
  name: string;
  /** Path in public/ */
  photo: string;
  /** CSS object-position that keeps the student in frame */
  focus: string;
  alt: string;
  caption: string;
};

const photo = (file: string) => `/images/students-abroad/${file}`;

export const spotlightStudents: SeedSpotlightStudent[] = [
  {
    name: "Riya",
    photo: photo("Riya 1.jpeg"),
    focus: "50% 28%",
    alt: "Riya in her graduation gown and cap, holding flowers on a sunny campus lawn",
    caption: "Sunlight, flowers and a well-earned smile. The day the hard work turns into a beginning.",
  },
  {
    name: "Shahid",
    photo: photo("Shahidd.png"),
    focus: "50% 40%",
    alt: "Shahid in his graduation gown and cap, arms wide, in a stone-paved square",
    caption: "Scroll in hand and a smile that says it was all worth it.",
  },
  {
    name: "Shameem",
    photo: photo("Shameem.jpeg"),
    focus: "50% 30%",
    alt: "Shameem in his graduation gown and cap in front of a domed building under a clear sky",
    caption: "Under a wide blue sky, one chapter closes and a brighter one begins.",
  },
];
