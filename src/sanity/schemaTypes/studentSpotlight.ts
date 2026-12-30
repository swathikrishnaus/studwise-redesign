import { defineField, defineType } from "sanity";
import { StarIcon } from "@sanity/icons/Star";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";

/* The homepage "Student spotlight" section: real photos of Studwise students
   abroad. Country, course and university are optional; the section shows
   them once filled in, and "Graduation day" until a country is added. */
export const studentSpotlight = defineType({
  name: "studentSpotlight",
  title: "Student spotlight",
  type: "document",
  icon: StarIcon,
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "studentSpotlight" }),
    defineField({
      name: "name",
      title: "Student name",
      type: "string",
      description: "First name is enough.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "photo",
      title: "Photo",
      type: "image",
      description: "Click the crop icon and drag the circle onto the student, so they stay in frame on every screen size.",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "alt",
      title: "Photo description",
      type: "string",
      description: 'For screen readers and search engines: what the photo shows, e.g. "Riya in her graduation gown on a campus lawn".',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "text",
      rows: 2,
      description: "One or two short sentences shown beside the photo.",
      validation: (rule) => rule.required().max(200),
    }),
    defineField({ name: "country", title: "Country", type: "string" }),
    defineField({ name: "course", title: "Course", type: "string" }),
    defineField({ name: "university", title: "University", type: "string" }),
  ],
  preview: {
    select: { title: "name", subtitle: "caption", media: "photo" },
  },
});
