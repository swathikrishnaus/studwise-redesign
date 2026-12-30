import { defineArrayMember, defineField, defineType } from "sanity";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { TOPICS } from "../../data/blogShared";

export const post = defineType({
  name: "post",
  title: "Blog post",
  type: "document",
  icon: DocumentTextIcon,
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "card", title: "Card & cover" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "content",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "slug",
      title: "URL",
      type: "slug",
      group: "content",
      description: 'The address of the post: studwise.in/blog/<this>. Click "Generate". Don\'t change it after publishing, or old links break.',
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "publishedAt",
      title: "Date",
      type: "date",
      group: "content",
      description: "Shown on the post. Posts are listed newest first.",
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "dek",
      title: "Standfirst",
      type: "text",
      rows: 2,
      group: "content",
      description: "Optional. One or two sentences shown under the title.",
    }),
    defineField({
      name: "excerpt",
      title: "Excerpt",
      type: "text",
      rows: 3,
      group: "content",
      description: "A short summary for the blog list, search results and Google (the first 160 characters).",
      validation: (rule) => rule.required().max(320),
    }),
    defineField({
      name: "body",
      title: "Article",
      type: "blockContent",
      group: "content",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "sources",
      title: "Sources",
      type: "array",
      group: "content",
      description: "For news: the official pages the facts were checked against. Listed under the article.",
      of: [
        defineArrayMember({
          type: "object",
          name: "source",
          fields: [
            defineField({ name: "label", title: "Label", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "url", title: "URL", type: "url", validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: "label", subtitle: "url" } },
        }),
      ],
    }),
    defineField({
      name: "topic",
      title: "Topic",
      type: "string",
      group: "card",
      description: "Sets the cover colour and icon, and the filter the post appears under.",
      options: { list: [...TOPICS], layout: "radio" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "kicker",
      title: "Cover word",
      type: "string",
      group: "card",
      description: 'The big word on the designed cover, usually the country: "UK", "Canada", "Kerala". Keep it to one short word.',
      validation: (rule) => rule.required().max(14),
    }),
    defineField({
      name: "coverImage",
      title: "Cover photo",
      type: "image",
      group: "card",
      description: "Optional. Replaces the designed cover with a photo.",
      options: { hotspot: true },
    }),
  ],
  orderings: [
    { title: "Newest first", name: "dateDesc", by: [{ field: "publishedAt", direction: "desc" }] },
  ],
  preview: {
    select: { title: "title", topic: "topic", date: "publishedAt", media: "coverImage" },
    prepare: ({ title, topic, date, media }) => ({ title, subtitle: [topic, date].filter(Boolean).join(" · "), media }),
  },
});
