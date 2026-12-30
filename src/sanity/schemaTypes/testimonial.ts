import { defineField, defineType } from "sanity";
import { CommentIcon } from "@sanity/icons/Comment";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";

export const LEVELS = ["MBA", "MSc", "MA", "BSc", "BA", "PhD", "Other"];

export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  icon: CommentIcon,
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "testimonial" }),
    defineField({
      name: "name",
      title: "Student name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description: 'Click "Generate". Used to keep each review unique.',
      options: { source: "name", maxLength: 80 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "photo",
      title: "Photo",
      type: "image",
      description: "A portrait. Click the crop icon to set the hotspot on the face, so it stays in frame on every card.",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "university",
      title: "University",
      type: "reference",
      to: [{ type: "university" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "course",
      title: "Course",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "level",
      title: "Level",
      type: "string",
      options: { list: LEVELS, layout: "radio", direction: "horizontal" },
    }),
    defineField({
      name: "quote",
      title: "Review",
      type: "text",
      rows: 6,
      description: "The student's words, as they wrote them.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "showOnHomepage",
      title: "Show on the homepage",
      type: "boolean",
      description: "Adds the review to the scrolling reviews on the homepage. Turn off for reviews that name another company.",
      initialValue: true,
    }),
    defineField({
      name: "featured",
      title: "Featured story",
      type: "boolean",
      description: "Shows the review as a large story at the top of the testimonials page.",
      initialValue: false,
    }),
    defineField({
      name: "highlight",
      title: "Highlighted phrase",
      type: "string",
      description: "Optional. A phrase copied exactly from the review, highlighted in the featured story.",
      hidden: ({ document }) => !document?.featured,
      validation: (rule) =>
        rule.custom((value, context) => {
          const quote = (context.document?.quote as string | undefined) ?? "";
          if (!value || quote.includes(value)) return true;
          return "Copy the phrase exactly as it appears in the review.";
        }),
    }),
  ],
  preview: {
    select: { title: "name", university: "university.short", course: "course", featured: "featured", media: "photo" },
    prepare: ({ title, university, course, featured, media }) => ({
      title: featured ? `★ ${title}` : title,
      subtitle: [university, course].filter(Boolean).join(" · "),
      media,
    }),
  },
});
