/* ==========================================================================
   Contact details and contact page copy
   ==========================================================================
   Phone numbers, emails, the WhatsApp number, offices and the contact page
   FAQs are managed in the CMS (studwise.in/studio → Contact details) and
   fetched by getContact() in sanity/content.ts. Server components call
   getContact(); client components read the same values with useContact()
   (components/layout/ContactProvider).

   fallbackContactDetails is what the site shows if the CMS document is
   missing or a field is left empty, and what `npm run seed` imports.
   ========================================================================== */

import type { Office } from "./offices";

export const contactIntro = {
  title: "Dreaming to go abroad for your studies?",
  text: "Studwise will guide you for all your needs in the best way this industry offers.",
};

export const faqIntro = "Do you still get questions in your mind? Leave your worries. Our team has always got your back.";

export type Faq = { q: string; a: string };

/** What the team edits in the studio */
export type ContactDetails = {
  /** Shown in the header, footer and contact sections; the first is the main number */
  phones: string[];
  /** The first is the main email, shown wherever only one fits */
  emails: string[];
  /** The number that WhatsApp buttons open a chat with */
  whatsapp: string;
  /** Where new enquiries and job applications are emailed */
  notifyEmail: string;
  offices: Office[];
  faqs: Faq[];
};

/** Contact details plus the values most components need */
export type Contact = ContactDetails & {
  phone: string;
  email: string;
  /** wa.me link to the WhatsApp number */
  whatsappHref: string;
};

export const withLinks = (details: ContactDetails): Contact => ({
  ...details,
  phone: details.phones[0],
  email: details.emails[0],
  whatsappHref: `https://wa.me/${details.whatsapp.replace(/\D/g, "")}`,
});

/** A WhatsApp link that opens the chat with a message typed in */
export const whatsappMessage = (contact: Contact, text: string) => `${contact.whatsappHref}?text=${encodeURIComponent(text)}`;

/* Copy and details from the live studwise.in/contact-us page */
export const fallbackContactDetails: ContactDetails = {
  phones: ["+91 91136 50884", "+91 75106 50884"],
  emails: ["info@studwise.in", "istudwise@gmail.com"],
  whatsapp: "+91 91136 50884",
  notifyEmail: "istudwise@gmail.com",
  // Map queries match the embeds on the live homepage
  offices: [
    {
      kind: "Head office",
      city: "Manjeri",
      address: "Happy Arcade, 1st Floor, Rajiv Gandhi Bypass, near Malabar Hospital, Melakkam, Manjeri, Kerala 676121",
      phones: ["+91 91136 50884"],
      emails: ["info@studwise.in", "istudwise@gmail.com"],
      mapQuery: "studwise",
    },
    {
      kind: "Branch office",
      city: "Valanchery",
      address: "Konnakkattil Tower, 2nd Floor, Calicut Road, Valanchery, Kerala",
      phones: ["+91 75106 50884"],
      emails: ["istudwise@gmail.com"],
      mapQuery: "studwise valanchery",
    },
    {
      kind: "Branch office",
      city: "Calicut",
      phones: ["+91 75919 80298"],
      emails: ["istudwise@gmail.com"],
      comingSoon: true,
    },
  ],
  faqs: [
    {
      q: "How long do study abroad programmes last?",
      a: "The duration of the study program actually depends on the program or level of degree you are pursuing. A undergraduate program generally takes three or four years, while, a master’s program usually takes one to two years. Some universities abroad offers even shorter durations programs like a year, a semester or even just few weeks. At the end of the day, it all depends on the program you choose.",
    },
    {
      q: "How much will studying abroad cost?",
      a: "Studying abroad is known to be an expensive process. Although it seems expensive for Indian students, there are several financial solutions to tackle those hurdles. There are several easy-to-avail scholarships available today that students can claim based on several criteria. There are also other funding options such as education loans for aspirants to eliminate financial hurdles.",
    },
    {
      q: "Is it possible to work part-time while studying?",
      a: "Yes. You can find part-time jobs for earning during your study abroad program. There are a lot of part-time jobs available which you can find in various ways.",
    },
  ],
};
