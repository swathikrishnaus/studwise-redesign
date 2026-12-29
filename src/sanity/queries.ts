/* GROQ queries for the website. Only published content is read (see
   lib/client.ts), and only the fields the pages use. Job applications and
   enquiries are never queried here. */

import { defineQuery } from "next-sanity";

const IMAGE = `{ asset, hotspot, crop }`;

export const TESTIMONIALS_QUERY = defineQuery(`
  *[_type == "testimonial" && defined(slug.current) && defined(photo.asset)] | order(orderRank) {
    "slug": slug.current,
    name,
    course,
    level,
    quote,
    "showOnHomepage": coalesce(showOnHomepage, true),
    "featured": coalesce(featured, false),
    highlight,
    photo ${IMAGE},
    university->{ short, name, country, "logo": logo.asset->url }
  }
`);

export const SPOTLIGHT_QUERY = defineQuery(`
  *[_type == "studentSpotlight" && defined(photo.asset)] | order(orderRank) {
    "id": _id,
    name,
    alt,
    caption,
    country,
    course,
    university,
    photo ${IMAGE}
  }
`);

const POST_SUMMARY = `
  "slug": slug.current,
  title,
  dek,
  excerpt,
  "date": publishedAt,
  topic,
  kicker,
  coverImage ${IMAGE},
  "words": length(string::split(pt::text(body), " ")),
  "headingText": body[style in ["h2", "h3"]].children[].text
`;

export const POST_SUMMARIES_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current)] | order(publishedAt desc, _createdAt desc) { ${POST_SUMMARY} }
`);

export const POST_QUERY = defineQuery(`
  *[_type == "post" && slug.current == $slug][0] {
    ${POST_SUMMARY},
    "sources": coalesce(sources[]{ label, url }, []),
    body[] {
      ...,
      _type == "image" => {
        _type,
        _key,
        alt,
        caption,
        "url": asset->url,
        "width": asset->metadata.dimensions.width,
        "height": asset->metadata.dimensions.height
      }
    }
  }
`);

export const OPENINGS_QUERY = defineQuery(`
  *[_type == "jobOpening" && isOpen != false && defined(slug.current)] | order(orderRank) {
    "id": slug.current,
    title,
    team,
    location,
    type,
    summary,
    "responsibilities": coalesce(responsibilities, []),
    "requirements": coalesce(requirements, []),
    "askExperience": coalesce(askExperience, false)
  }
`);

/** For the application form: the role being applied for, read fresh */
export const OPENING_FOR_APPLICATION_QUERY = defineQuery(`
  *[_type == "jobOpening" && slug.current == $id && isOpen != false][0] { _id, title, "askExperience": coalesce(askExperience, false) }
`);

export const CONTACT_QUERY = defineQuery(`
  *[_type == "contactDetails" && _id == "contactDetails"][0] {
    phones,
    emails,
    whatsapp,
    notifyEmail,
    offices[] { kind, city, address, "phones": coalesce(phones, []), "emails": coalesce(emails, []), mapQuery, "comingSoon": coalesce(comingSoon, false) },
    "faqs": faqs[] { q, a }
  }
`);
