import { defineArrayMember, defineField, defineType } from "sanity";
import { isAdmin } from "../roles";
import { PinIcon } from "@sanity/icons/Pin";

/* One document (ID "contactDetails") holding the phone numbers, emails,
   offices and contact page FAQs shown across the website. The studio opens
   it directly from the menu, and it can't be duplicated or deleted
   (sanity.config.ts). Empty fields fall back to the original details in
   src/data/contact.ts, so the site never shows a blank phone number. */

const PHONE = /^\+?[\d\s()-]{7,}$/;

const phone = defineArrayMember({
  type: "string",
  validation: (rule) => rule.required().regex(PHONE, { name: "phone number" }),
});

const email = defineArrayMember({ type: "string", validation: (rule) => rule.required().email() });

const office = defineArrayMember({
  name: "office",
  title: "Office",
  type: "object",
  icon: PinIcon,
  fields: [
    defineField({
      name: "kind",
      title: "Type",
      type: "string",
      options: { list: ["Head office", "Branch office"], layout: "radio", direction: "horizontal" },
      initialValue: "Branch office",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "city", title: "City", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "comingSoon",
      title: "Opening soon",
      type: "boolean",
      description: "Shows the office as opening soon, without an address or map.",
      initialValue: false,
    }),
    defineField({ name: "address", title: "Address", type: "text", rows: 2, hidden: ({ parent }) => Boolean(parent?.comingSoon) }),
    defineField({ name: "phones", title: "Phone numbers", type: "array", of: [phone], validation: (rule) => rule.min(1) }),
    defineField({ name: "emails", title: "Emails", type: "array", of: [email] }),
    defineField({
      name: "mapQuery",
      title: "Map search",
      type: "string",
      description: 'What to search on Google Maps for this office, e.g. "studwise valanchery". Check it finds the right place.',
      hidden: ({ parent }) => Boolean(parent?.comingSoon),
    }),
  ],
  preview: {
    select: { city: "city", kind: "kind", comingSoon: "comingSoon" },
    prepare: ({ city, kind, comingSoon }) => ({ title: city, subtitle: comingSoon ? `${kind} · opening soon` : kind }),
  },
});

export const contactDetails = defineType({
  name: "contactDetails",
  title: "Contact details",
  type: "document",
  icon: PinIcon,
  // Admin-only (see sanity/roles.ts): read-only for editors
  readOnly: ({ currentUser }) => !isAdmin(currentUser),
  groups: [
    { name: "contact", title: "Phone & email", default: true },
    { name: "offices", title: "Offices" },
    { name: "faqs", title: "Contact page FAQs" },
  ],
  fields: [
    defineField({
      name: "phones",
      title: "Phone numbers",
      type: "array",
      of: [phone],
      group: "contact",
      description: "Shown in the header, footer and contact sections. The first is the main number (call buttons).",
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "emails",
      title: "Emails",
      type: "array",
      of: [email],
      group: "contact",
      description: "The first is the main email, shown wherever there's room for only one.",
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "whatsapp",
      title: "WhatsApp number",
      type: "string",
      group: "contact",
      description: 'Every "Chat on WhatsApp" button opens a chat with this number. Include the country code, e.g. +91 91136 50884.',
      validation: (rule) => rule.required().regex(PHONE, { name: "phone number" }),
    }),
    defineField({
      name: "notifyEmail",
      title: "Send new enquiries to",
      type: "string",
      group: "contact",
      description: "Contact form messages, advisor requests and job applications are emailed here (when email is set up). They are saved in the studio either way.",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "offices",
      title: "Offices",
      type: "array",
      of: [office],
      group: "offices",
      description: "Shown on the homepage, About and Contact pages, in this order.",
      validation: (rule) => rule.min(1),
    }),
    defineField({
      name: "faqs",
      title: "FAQs",
      type: "array",
      group: "faqs",
      of: [
        defineArrayMember({
          name: "faq",
          title: "Question",
          type: "object",
          fields: [
            defineField({ name: "q", title: "Question", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "a", title: "Answer", type: "text", rows: 4, validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: "q", subtitle: "a" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Contact details" }) },
});
