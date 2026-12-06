/* ==========================================================================
   Global Course Finder
   ==========================================================================
   Master's programmes and their best study destinations, from the client's
   "Studwise Course Finder Web Copy" (target audience: Kerala graduates).
   Titles, descriptions, tags and countries follow that copy. The degrees
   each course suits come from the same copy (the area's tag and any
   "best for" note on the course) and only drive the "I studied" filter.
   ========================================================================== */

export const COUNTRIES = {
  gb: "UK",
  ie: "Ireland",
  de: "Germany",
  fr: "France",
  es: "Spain",
  se: "Sweden",
  fi: "Finland",
  lv: "Latvia",
  lt: "Lithuania",
  si: "Slovenia",
  sk: "Slovakia",
  hu: "Hungary",
  bg: "Bulgaria",
  my: "Malaysia",
} as const;

/** ISO 3166 code, matching /public/flags/{code}.svg */
export type CountryCode = keyof typeof COUNTRIES;

export const DEGREES = ["BA", "BCom", "BBA", "BCA", "BSc", "BTech", "BArch", "BFA", "Nursing / Pharmacy", "BSW"] as const;
export type Degree = (typeof DEGREES)[number];

const ALL: readonly Degree[] = DEGREES;

export type Course = {
  /** MBA, MSc, MA or MA/MSc */
  award: string;
  title: string;
  text: string;
  countries: CountryCode[];
  /** Degrees this course suits, when narrower or wider than its area's */
  suits?: readonly Degree[];
  /** A short badge from the copy */
  highlight?: string;
};

export type CourseArea = {
  id: string;
  name: string;
  tag: string;
  text: string;
  /** Degrees the area's courses suit, unless a course says otherwise */
  suits: readonly Degree[];
  /** SVG path (24 × 24, stroked) */
  icon: string;
  courses: Course[];
};

export const courseAreas: CourseArea[] = [
  {
    id: "business",
    name: "Business & Management",
    tag: "Open to all graduates",
    text: "The most popular sector. Ideal for BA, BSc, BCom, BBA, BCA, or BTech graduates looking to step into global leadership and corporate roles.",
    suits: ALL,
    icon: "M9 6V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1m-11 0h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm-1 6h18",
    courses: [
      {
        award: "MBA",
        title: "Master of Business Administration",
        text: "Available for freshers and experienced professionals.",
        countries: ["gb", "fr", "de", "es", "my"],
        highlight: "Most popular",
      },
      {
        award: "MSc",
        title: "International Business",
        text: "For those interested in global trade and enterprise.",
        countries: ["gb", "fr", "ie", "lv", "si"],
      },
      {
        award: "MSc",
        title: "Project Management",
        text: "Lead projects in any industry. Highly recommended for BTech and BBA graduates.",
        countries: ["gb", "de", "se", "si"],
      },
      {
        award: "MSc",
        title: "Supply Chain & Logistics Management",
        text: "A sector with massive global job opportunities.",
        countries: ["de", "gb", "my", "hu", "sk"],
      },
      {
        award: "MSc",
        title: "Human Resource Management (HRM)",
        text: "Build a career in HR, regardless of your UG background.",
        countries: ["gb", "ie", "fr", "lt"],
      },
    ],
  },
  {
    id: "it-data",
    name: "IT, Data & Technology",
    tag: "Conversion friendly · Open to all",
    text: "Don't have a Computer Science degree? No problem! These conversion courses are perfect for graduates from BCom, BA, or BSc (Physics/Maths) who want to enter the booming tech industry.",
    suits: ALL,
    icon: "M8 9l-3 3 3 3m8-6 3 3-3 3M13.5 6l-3 12",
    courses: [
      {
        award: "MSc",
        title: "Data Science / Data Analytics",
        text: "Currently the highest-in-demand course globally.",
        countries: ["ie", "de", "se", "fi", "gb"],
        highlight: "Most in demand",
      },
      {
        award: "MSc",
        title: "Business Analytics",
        text: "The perfect blend of business and data. Best for BCom, BBA and BCA graduates.",
        countries: ["gb", "ie", "fr", "my", "lv"],
      },
      {
        award: "MSc",
        title: "Cyber Security",
        text: "Step into the fast-growing world of IT security.",
        countries: ["gb", "ie", "fi", "lt", "bg"],
      },
      {
        award: "MSc",
        title: "Artificial Intelligence (AI)",
        text: "Explore futuristic tech opportunities.",
        countries: ["de", "se", "gb", "fi", "si"],
      },
      {
        award: "MSc",
        title: "Digital Marketing",
        text: "For creative minds interested in online marketing and tech.",
        countries: ["gb", "es", "fr", "ie", "my"],
      },
    ],
  },
  {
    id: "finance",
    name: "Finance & Accounting",
    tag: "Best for commerce & maths backgrounds",
    text: "Tailored for graduates with a background in Commerce, Economics, or Mathematics who wish to excel in global finance.",
    suits: ["BCom", "BBA", "BA", "BSc"],
    icon: "M4 19h16M6 16V10m4 6V10m4 6V10m4 6V10M3 8l9-5 9 5H3Z",
    courses: [
      {
        award: "MSc",
        title: "Accounting and Finance",
        text: "Often comes with professional exemptions (ACCA/CIMA).",
        countries: ["gb", "ie", "my", "fr"],
        highlight: "ACCA/CIMA exemptions",
      },
      {
        award: "MSc",
        title: "Financial Technology (FinTech)",
        text: "A modern blend of finance and tech. Suitable for BCA, BCom and BTech graduates.",
        countries: ["gb", "ie", "lt", "se", "de"],
        suits: ["BCom", "BBA", "BA", "BSc", "BCA", "BTech"],
      },
      {
        award: "MSc",
        title: "Investment and Banking",
        text: "Step into the dynamic world of stock markets and global banking.",
        countries: ["gb", "fr", "de", "es", "hu"],
      },
    ],
  },
  {
    id: "healthcare",
    name: "Healthcare & Life Sciences",
    tag: "Science & healthcare background required",
    text: "Designed for graduates in Nursing, Pharmacy, Science, or Social Work aiming for global healthcare careers.",
    suits: ["BSc", "Nursing / Pharmacy", "BSW"],
    icon: "M12 20s-7.5-4.4-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.6-7.5 10-7.5 10Zm-3.5-8h2l1-2 2 4 1-2h1",
    courses: [
      {
        award: "MSc",
        title: "Public Health (MPH)",
        text: "Step into healthcare policy and management. Open to Science and Arts graduates.",
        countries: ["gb", "se", "fi", "bg", "lv"],
        suits: ["BSc", "Nursing / Pharmacy", "BSW", "BA"],
      },
      {
        award: "MSc",
        title: "Healthcare Management",
        text: "Manage hospitals and health institutions. BBA and BCom graduates can also apply.",
        countries: ["gb", "ie", "my", "sk"],
        suits: ["BSc", "Nursing / Pharmacy", "BSW", "BBA", "BCom"],
      },
      {
        award: "MSc",
        title: "Biotechnology / Microbiology",
        text: "For science graduates interested in advanced lab and research roles.",
        countries: ["de", "se", "hu", "sk", "fr"],
        suits: ["BSc", "Nursing / Pharmacy"],
      },
    ],
  },
  {
    id: "engineering",
    name: "Engineering & Construction",
    tag: "BTech / BArch / BSc required",
    text: "Specialized programs for technical graduates looking to elevate their skills and secure high-paying roles abroad.",
    suits: ["BTech", "BArch", "BSc"],
    icon: "M3 21h18M5 21V10l7-6 7 6v11M9 21v-6h6v6",
    courses: [
      {
        award: "MSc",
        title: "Engineering Management",
        text: "Combine your technical knowledge with advanced management skills.",
        countries: ["de", "gb", "fr", "se", "fi"],
      },
      {
        award: "MSc",
        title: "Construction Project Management",
        text: "A highly demanded course for Civil Engineering and Architecture graduates.",
        countries: ["gb", "ie", "my", "si", "lv"],
      },
      {
        award: "MSc",
        title: "Renewable Energy / Sustainability",
        text: "Equip yourself for the future of green technology.",
        countries: ["de", "se", "fi", "es", "fr"],
      },
    ],
  },
  {
    id: "media-social",
    name: "Media, Arts & Social Sciences",
    tag: "Open to all graduates",
    text: "For creative individuals aiming for careers in communication, education, and international relations.",
    suits: ALL,
    icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-9-9h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z",
    courses: [
      {
        award: "MA",
        title: "Digital Media and Communication",
        text: "Build a career in media, journalism, and content creation.",
        countries: ["gb", "es", "fr", "lv", "lt"],
      },
      {
        award: "MA",
        title: "TESOL",
        text: "Teaching English to Speakers of Other Languages. Secure international teaching opportunities.",
        countries: ["gb", "ie", "my", "es"],
      },
      {
        award: "MA",
        title: "International Relations",
        text: "Perfect for those interested in global politics and diplomacy.",
        countries: ["fr", "de", "gb", "hu", "sk"],
      },
    ],
  },
  {
    id: "creative",
    name: "Creative Arts, Design & Film",
    tag: "Open to all · Portfolio may be required",
    text: "For individuals passionate about visual storytelling, fashion, and the creative industry. Perfect for BA, BFA, BSc, or any creative minds.",
    suits: ALL,
    icon: "M4 6h16v12H4V6Zm0 4h16M8 6l-2 4m6-4-2 4m6-4-2 4",
    courses: [
      {
        award: "MA",
        title: "Film Production / Cinema Studies",
        text: "Step into the world of movies, directing, and cinematography.",
        countries: ["fr", "gb", "es", "hu", "bg"],
      },
      {
        award: "MA",
        title: "Photography",
        text: "Turn your passion for photography into an international professional career.",
        countries: ["fr", "gb", "de", "lv", "lt"],
      },
      {
        award: "MA/MSc",
        title: "Fashion Management & Design",
        text: "Explore the global fashion industry. Business graduates can also apply for Fashion Management.",
        countries: ["fr", "gb", "es", "de"],
      },
      {
        award: "MA",
        title: "Graphic Design / Visual Communication",
        text: "Advanced studies in design, animation, and visual media.",
        countries: ["gb", "de", "es", "si"],
      },
    ],
  },
];

export const courseCount = courseAreas.reduce((n, a) => n + a.courses.length, 0);

/** Every country with at least one course, most-offered first */
export const courseCountries: CountryCode[] = (() => {
  const tally = new Map<CountryCode, number>();
  for (const a of courseAreas) for (const c of a.courses) for (const k of c.countries) tally.set(k, (tally.get(k) ?? 0) + 1);
  return [...tally.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
})();
