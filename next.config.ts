import type { NextConfig } from "next";
import { legacyBlogSlugs } from "./src/data/legacyBlogSlugs";
import { serviceDetails } from "./src/data/serviceDetails";

const nextConfig: NextConfig = {
  images: {
    // Photos uploaded in the CMS (testimonials, blog covers, university logos)
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" }],
  },
  redirects() {
    return [
      // The old WordPress About page lived at /about-us/; keep its links working
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      // The team is shown on the About page; there is no separate team page
      { source: "/team", destination: "/about#our-team", permanent: true },
      // The internship service was withdrawn; its old addresses lead to the services
      { source: "/services/internship-services", destination: "/#services", permanent: false },
      { source: "/study-abroad-internship-programs", destination: "/#services", permanent: false },
      // Old WordPress service pages
      ...serviceDetails.map((s) => ({ source: s.legacyPath, destination: `/services/${s.slug}`, permanent: true })),
      // Old WordPress articles lived at the site root (/<slug>/)
      ...legacyBlogSlugs.map((slug) => ({ source: `/${slug}`, destination: `/blog/${slug}`, permanent: true })),
    ];
  },
};

export default nextConfig;
