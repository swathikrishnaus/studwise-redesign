import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { getPostSummaries } from "@/sanity/content";
import { serviceDetails } from "@/data/serviceDetails";
import { destinations } from "@/data/destinations";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPostSummaries();
  const routes = [
    "",
    "/about",
    "/study-destinations",
    "/universities",
    "/courses",
    "/services",
    "/testimonials",
    "/careers",
    "/blog",
    "/contact",
    "/privacy-policy",
    "/terms-and-conditions",
  ];

  return [
    ...routes.map((route) => ({
      url: `${SITE_URL}${route}`,
      lastModified: new Date(),
      changeFrequency: route === "" ? ("weekly" as const) : ("monthly" as const),
      priority: route === "" ? 1 : 0.8,
    })),
    ...serviceDetails.map((s) => ({
      url: `${SITE_URL}/services/${s.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...destinations.map((d) => ({
      url: `${SITE_URL}/study-destinations/${d.slug}`,
      lastModified: new Date(`${d.checked}T00:00:00`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...posts.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: new Date(`${p.date}T00:00:00`),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
