import { defineField, defineType } from "sanity";
import { EnvelopeIcon } from "@sanity/icons/Envelope";

export const ENQUIRY_STATUSES = [
  { title: "New", value: "new" },
  { title: "Contacted", value: "contacted" },
  { title: "Became a student", value: "converted" },
  { title: "Closed", value: "closed" },
];

export const ENQUIRY_FORMS = [
  { title: "Contact page", value: "contact" },
  { title: "Talk to an advisor", value: "advisor" },
];

/* Enquiries are created by the website's forms (app/api/contact): the
   contact page form and the "Talk to an advisor" form. Like job
   applications, their IDs start with "enquiries." so public API reads never
   return them: only signed-in studio users and the server's token can. The
   visitor's answers are read-only; the team works with the status and notes. */
export const enquiry = defineType({
  name: "enquiry",
  title: "Enquiry",
  type: "document",
  icon: EnvelopeIcon,
  fields: [
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: ENQUIRY_STATUSES, layout: "radio", direction: "horizontal" },
      initialValue: "new",
    }),
    defineField({
      name: "internalNotes",
      title: "Team notes",
      type: "text",
      rows: 4,
      description: "Only visible here, never to the student.",
    }),
    defineField({ name: "form", title: "Sent from", type: "string", options: { list: ENQUIRY_FORMS }, readOnly: true }),
    defineField({ name: "name", title: "Name", type: "string", readOnly: true }),
    defineField({ name: "phone", title: "Phone / WhatsApp", type: "string", readOnly: true }),
    defineField({ name: "email", title: "Email", type: "string", readOnly: true }),
    defineField({ name: "destination", title: "Destination", type: "string", readOnly: true }),
    defineField({ name: "intake", title: "Intake", type: "string", readOnly: true }),
    defineField({ name: "message", title: "Message", type: "text", rows: 5, readOnly: true }),
    defineField({ name: "page", title: "Page", type: "string", description: "The page the form was sent from.", readOnly: true }),
    defineField({ name: "submittedAt", title: "Submitted", type: "datetime", readOnly: true }),
  ],
  orderings: [{ title: "Newest first", name: "submittedDesc", by: [{ field: "submittedAt", direction: "desc" }] }],
  preview: {
    select: { name: "name", form: "form", destination: "destination", status: "status", submittedAt: "submittedAt" },
    prepare: ({ name, form, destination, status, submittedAt }) => ({
      title: name,
      subtitle: [
        ENQUIRY_STATUSES.find((s) => s.value === status)?.title ?? "New",
        form === "advisor" ? (destination ? `Advisor · ${destination}` : "Advisor") : "Contact page",
        submittedAt && new Date(submittedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      ]
        .filter(Boolean)
        .join(" · "),
    }),
  },
});
