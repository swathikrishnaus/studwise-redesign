"use client";

import { createContext, use } from "react";
import type { ReactNode } from "react";
import { fallbackContactDetails, withLinks } from "@/data/contact";
import type { Contact } from "@/data/contact";

/* Hands the contact details from the CMS (fetched once by SiteShell on the
   server) to client components such as the header, menus and forms. Server
   components call getContact() in sanity/content.ts instead. */

const ContactContext = createContext<Contact>(withLinks(fallbackContactDetails));

export function ContactProvider({ contact, children }: { contact: Contact; children: ReactNode }) {
  return <ContactContext value={contact}>{children}</ContactContext>;
}

/** Phone numbers, emails, WhatsApp link, offices and FAQs */
export const useContact = () => use(ContactContext);
