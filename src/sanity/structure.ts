import type { StructureBuilder, StructureResolver } from "sanity/structure";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import { CaseIcon } from "@sanity/icons/Case";
import { CommentIcon } from "@sanity/icons/Comment";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { HomeIcon } from "@sanity/icons/Home";
import { InboxIcon } from "@sanity/icons/Inbox";
import { PinIcon } from "@sanity/icons/Pin";
import { StarIcon } from "@sanity/icons/Star";
import { UserIcon } from "@sanity/icons/User";
import { isAdmin } from "./roles";

/** An inbox for documents the website creates: "New" first, then everything */
const inbox = (S: StructureBuilder, type: string, title: string, newTitle: string, allIcon: typeof InboxIcon) =>
  S.listItem()
    .title(title)
    .icon(InboxIcon)
    .child(
      S.list()
        .title(title)
        .items([
          S.listItem()
            .title("New")
            .icon(InboxIcon)
            .child(
              S.documentList()
                .title(newTitle)
                .schemaType(type)
                .filter(`_type == "${type}" && status == "new"`)
                .defaultOrdering([{ field: "submittedAt", direction: "desc" }])
            ),
          S.listItem()
            .title(`All ${title.toLowerCase()}`)
            .icon(allIcon)
            .child(
              S.documentList()
                .title(`All ${title.toLowerCase()}`)
                .schemaType(type)
                .filter(`_type == "${type}"`)
                .defaultOrdering([{ field: "submittedAt", direction: "desc" }])
            ),
        ])
    );

/** The "Website content" menu: what's on the website. Editors see the
    blog, testimonials and student spotlights; admins also see contact
    details and job openings (admin-only, see sanity/roles.ts). */
export const contentStructure: StructureResolver = (S, context) => {
  const admin = isAdmin(context.currentUser);
  return S.list()
    .title("Website content")
    .items([
      S.listItem()
        .title("Blog posts")
        .icon(DocumentTextIcon)
        .child(
          S.documentTypeList("post")
            .title("Blog posts")
            .defaultOrdering([{ field: "publishedAt", direction: "desc" }])
        ),

      S.divider(),

      // Drag to reorder: the website shows testimonials in this order
      orderableDocumentListDeskItem({ type: "testimonial", title: "Testimonials", icon: CommentIcon, S, context }),
      S.documentTypeListItem("university").title("Universities").icon(HomeIcon),
      // Drag to reorder: the homepage spotlight shows students in this order
      orderableDocumentListDeskItem({ type: "studentSpotlight", title: "Student spotlights", icon: StarIcon, S, context }),

      ...(admin
        ? [
            S.divider(),
            // A single document, opened directly
            S.listItem()
              .title("Contact details")
              .id("contactDetails")
              .icon(PinIcon)
              .child(S.document().schemaType("contactDetails").documentId("contactDetails").title("Contact details")),
            // Drag to reorder: the careers page lists open roles in this order
            orderableDocumentListDeskItem({ type: "jobOpening", title: "Job openings", icon: CaseIcon, S, context }),
          ]
        : []),
    ]);
};

/** The "Enquiries & applications" menu (the private project, admins only) */
export const privateStructure: StructureResolver = (S) =>
  S.list()
    .title("Enquiries & applications")
    .items([
      inbox(S, "enquiry", "Enquiries", "New enquiries", EnvelopeIcon),
      inbox(S, "jobApplication", "Applications", "New applications", UserIcon),
    ]);
