import { defineField, defineType } from "sanity";
import { HomeIcon } from "@sanity/icons/Home";

/** A university a testimonial can name. Kept as its own document so a
    university's name and logo are typed once and shared by every review. */
export const university = defineType({
  name: "university",
  title: "University",
  type: "document",
  icon: HomeIcon,
  fields: [
    defineField({
      name: "name",
      title: "Full name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "short",
      title: "Short name",
      type: "string",
      description: 'Shown on small photo cards, e.g. "ARU" or "UEL".',
      validation: (rule) => rule.required().max(20),
    }),
    defineField({
      name: "country",
      title: "Country",
      type: "string",
      description: 'Used in "Now in the UK" on featured stories.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "logo",
      title: "Logo",
      type: "image",
      description: "Optional. A transparent PNG or SVG looks best.",
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "country", media: "logo" },
  },
});
