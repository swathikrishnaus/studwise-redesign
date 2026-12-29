import type { NavLink } from "@/types";

/* ==========================================================================
   Navigation Data
   ==========================================================================
   Header: Destinations, Courses, Services (nine services), Testimonials, Blogs and
   Career, plus a Contact Us action and the header phone numbers and email.
   Services opens a mega menu; the rest are plain links. The About page's
   sections are linked from the footer.
   ========================================================================== */

export type MegaItem = {
  label: string;
  href: string;
  description: string;
  /** SVG path (24 × 24, stroked) */
  icon: string;
};

export type MegaGroup = { title: string; items: MegaItem[] };

const ICONS = {
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm3.5-12.5-2 5-5 2 2-5 5-2Z",
  cap: "M12 14l9-5-9-5-9 5 9 5zm0 0v6m-6.5-9.4V16c0 1.1 2.9 3 6.5 3s6.5-1.9 6.5-3v-5.4",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm-3.6-1.2L7 21l5-2.5 5 2.5-1.4-7.2",
  book: "M12 6.5C10.5 5.3 8.4 4.5 6 4.5c-1.1 0-2.1.2-3 .5v14c.9-.3 1.9-.5 3-.5 2.4 0 4.5.8 6 2m0-14c1.5-1.2 3.6-2 6-2 1.1 0 2.1.2 3 .5v14c-.9-.3-1.9-.5-3-.5-2.4 0-4.5.8-6 2m0-14v14",
  passport: "M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm6 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-3 3.5h6",
  plane: "M21.5 15.6v-1.8l-8-5V3.3a1.5 1.5 0 0 0-3 0v5.5l-8 5v1.8l8-2.5v5.5l-2 1.5V22l3.5-1 3.5 1v-1.4l-2-1.5v-5.5l8 2.5Z",
  pin: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z",
};

/** The nine services on studwise.in, grouped by stage of the journey */
export const serviceMenu: MegaGroup[] = [
  {
    title: "Plan & apply",
    items: [
      { label: "Career Counselling", href: "/services/career-counselling", description: "Find the course and career path that fits you", icon: ICONS.compass },
      { label: "University Registration", href: "/services/university-registration", description: "Shortlists and applications to the right universities", icon: ICONS.cap },
      { label: "Scholarship Assistance", href: "/services/scholarship-assistance", description: "Guidance on scholarships universities offer", icon: ICONS.award },
    ],
  },
  {
    title: "Prepare & travel",
    items: [
      { label: "IELTS / TOEFL / EPT Tests", href: "/services/ielts-toefl-ept", description: "Coaching to boost your language test scores", icon: ICONS.book },
      { label: "Visa Assistance", href: "/services/visa-assistance", description: "Visa processing and document support", icon: ICONS.passport },
      { label: "Pre-Landing Services", href: "/services/pre-landing-services", description: "Everything sorted before you fly", icon: ICONS.plane },
    ],
  },
  {
    title: "Settle in abroad",
    items: [
      { label: "Post-Landing Services", href: "/services/post-landing-services", description: "Help on arrival in your new country", icon: ICONS.pin },
      { label: "Accommodation Assistance", href: "/services/accommodation-assistance", description: "Housing within your budget, and part-time work guidance", icon: ICONS.home },
    ],
  },
];

/** The About page's banner first, then each section of the page in order (ids set in
    components/about-page; #our-vision and #our-values open those tabs of
    the Purpose section). Listed in the footer's About column. */
export const aboutMenu: NavLink[] = [
  { label: "About Studwise", href: "/about" },
  { label: "Who we are", href: "/about#who-we-are" },
  { label: "Vision & mission", href: "/about#our-vision" },
  { label: "Core values", href: "/about#our-values" },
  { label: "Our approach", href: "/about#our-approach" },
  { label: "Our team", href: "/about#our-team" },
  { label: "Why choose us", href: "/about#why-choose-us" },
  { label: "Our centres", href: "/about#our-centres" },
];

export type MainNavItem = NavLink & { mega?: "services" };

/** The header's links; Contact is its own button beside them (the logo links home) */
export const mainNavLinks: MainNavItem[] = [
  { label: "Destinations", href: "/study-destinations" },
  { label: "Courses", href: "/courses" },
  { label: "Services", href: "/services", mega: "services" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Blogs", href: "/blog" },
  { label: "Career", href: "/careers" },
];

/** The phone tab bar's links (components/navigation/MobileTabBar); the
    hamburger menu leaves these out so the two never repeat each other */
export const mobileTabLinks: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Blogs", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export const footerNavLinks: NavLink[] = [
  { label: "About Us", href: "/about" },
  { label: "Course Finder", href: "/courses" },
  { label: "Services", href: "/services" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Blogs", href: "/blog" },
  { label: "Careers", href: "/careers" },
  { label: "Contact Us", href: "/contact" },
];

/** Social profiles linked from studwise.in (Instagram and WhatsApp). The
    WhatsApp link here is a placeholder: use socialLinksFor(), which points
    it at the number set in the studio. */
export const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/studwise.in/",
    /** Brand fill behind the white glyph */
    brand: "bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285aeb_90%)]",
    icon: "M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.2.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.2.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2ZM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4Zm5.2-9.6a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z",
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/919113650884",
    brand: "bg-[#25d366]",
    icon: "M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3ZM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z",
  },
];

/** The social links, with WhatsApp opening a chat with the studio's number */
export const socialLinksFor = (contact: { whatsappHref: string }) =>
  socialLinks.map((s) => (s.label === "WhatsApp" ? { ...s, href: contact.whatsappHref } : s));
