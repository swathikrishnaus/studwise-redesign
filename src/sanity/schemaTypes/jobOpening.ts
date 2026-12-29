import { defineArrayMember, defineField, defineType } from "sanity";
import { isAdmin } from "../roles";
import { CaseIcon } from "@sanity/icons/Case";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";

export const JOB_TYPES = ["Full-time", "Part-time", "Internship"];

const bullets = defineArrayMember({ type: "string", validation: (rule) => rule.required() });

export const jobOpening = defineType({
  name: "jobOpening",
  title: "Job opening",
  type: "document",
  icon: CaseIcon,
  // Admin-only (see sanity/roles.ts): read-only for editors
  readOnly: ({ currentUser }) => !isAdmin(currentUser),
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "jobOpening" }),
    defineField({
      name: "isOpen",
      title: "Accepting applications",
      type: "boolean",
      description: "Turn off to take the role off the careers page without deleting it.",
      initialValue: true,
    }),
    defineField({
      name: "title",
      title: "Job title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "ID",
      type: "slug",
      description: 'Click "Generate". Links applications to this role.',
      options: { source: "title", maxLength: 64 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "team",
      title: "Team",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "type",
      title: "Type",
      type: "string",
      options: { list: JOB_TYPES, layout: "radio", direction: "horizontal" },
      initialValue: "Full-time",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "summary",
      title: "Summary",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "responsibilities",
      title: "What you'll do",
      type: "array",
      of: [bullets],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "requirements",
      title: "What we're looking for",
      type: "array",
      of: [bullets],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "askExperience",
      title: "Ask about consultancy experience",
      type: "boolean",
      description:
        "Adds questions on study abroad experience and the applicant's current or last consultancy to the application form.",
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: "title", location: "location", type: "type", isOpen: "isOpen" },
    prepare: ({ title, location, type, isOpen }) => ({
      title: isOpen === false ? `${title} (closed)` : title,
      subtitle: [type, location].filter(Boolean).join(" · "),
    }),
  },
});
