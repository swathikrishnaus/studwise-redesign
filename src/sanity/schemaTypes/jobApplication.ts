import { defineField, defineType } from "sanity";
import { UserIcon } from "@sanity/icons/User";

export const APPLICATION_STATUSES = [
  { title: "New", value: "new" },
  { title: "Reviewing", value: "reviewing" },
  { title: "Shortlisted", value: "shortlisted" },
  { title: "Interview", value: "interview" },
  { title: "Hired", value: "hired" },
  { title: "Not selected", value: "rejected" },
];

/* Applications are created by the careers form (app/api/careers/apply), never
   in the studio. They live in the "Studwise Private" project, whose dataset
   is private and whose only members are admins: editors and the public can't
   read them. (Their IDs also start with "applications.", which Sanity never
   returns to unsigned requests, as a second safeguard.) The applicant's
   answers are read-only; the team works with the status and notes. */
export const jobApplication = defineType({
  name: "jobApplication",
  title: "Job application",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: APPLICATION_STATUSES, layout: "radio", direction: "horizontal" },
      initialValue: "new",
    }),
    defineField({
      name: "internalNotes",
      title: "Team notes",
      type: "text",
      rows: 4,
      description: "Only visible here, never to the applicant.",
    }),
    defineField({ name: "role", title: "Role", type: "string", readOnly: true }),
    // Job openings are in the other project, so the role is kept by its ID
    defineField({ name: "openingId", title: "Job opening ID", type: "string", readOnly: true }),
    defineField({ name: "name", title: "Name", type: "string", readOnly: true }),
    defineField({ name: "email", title: "Email", type: "string", readOnly: true }),
    defineField({ name: "phone", title: "Phone", type: "string", readOnly: true }),
    defineField({ name: "experience", title: "Study abroad experience", type: "string", readOnly: true }),
    defineField({
      name: "employment",
      title: "Consultancy",
      type: "string",
      readOnly: true,
      options: { list: [{ title: "Currently working there", value: "current" }, { title: "Previously worked there", value: "previous" }] },
    }),
    defineField({ name: "consultancy", title: "Consultancy name", type: "string", readOnly: true }),
    defineField({ name: "designation", title: "Designation", type: "string", readOnly: true }),
    defineField({ name: "note", title: "About them", type: "text", rows: 4, readOnly: true }),
    defineField({ name: "resume", title: "Resume", type: "file", readOnly: true }),
    defineField({ name: "submittedAt", title: "Submitted", type: "datetime", readOnly: true }),
  ],
  orderings: [{ title: "Newest first", name: "submittedDesc", by: [{ field: "submittedAt", direction: "desc" }] }],
  preview: {
    select: { name: "name", role: "role", status: "status", submittedAt: "submittedAt" },
    prepare: ({ name, role, status, submittedAt }) => ({
      title: name,
      subtitle: [
        APPLICATION_STATUSES.find((s) => s.value === status)?.title ?? "New",
        role,
        submittedAt && new Date(submittedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      ]
        .filter(Boolean)
        .join(" · "),
    }),
  },
});
