import type { StructureBuilder, StructureResolver } from "sanity/structure";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import { CaseIcon } from "@sanity/icons/Case";
import { CommentIcon } from "@sanity/icons/Comment";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { HomeIcon } from "@sanity/icons/Home";
import { InboxIcon } from "@sanity/icons/Inbox";
import { PinIcon } from "@sanity/icons/Pin";
import { UserIcon } from "@sanity/icons/User";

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

/** The studio's left-hand menu, grouped the way the team works:
    enquiries and contact details, testimonials, the blog, and careers with
    incoming applications. */
export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("Studwise")
    .items([
      inbox(S, "enquiry", "Enquiries", "New enquiries", EnvelopeIcon),
      // A single document, opened directly
      S.listItem()
        .title("Contact details")
        .id("contactDetails")
        .icon(PinIcon)
        .child(S.document().schemaType("contactDetails").documentId("contactDetails").title("Contact details")),

      S.divider(),

      // Drag to reorder: the website shows testimonials in this order
      orderableDocumentListDeskItem({ type: "testimonial", title: "Testimonials", icon: CommentIcon, S, context }),
      S.documentTypeListItem("university").title("Universities").icon(HomeIcon),

      S.divider(),

      S.listItem()
        .title("Blog posts")
        .icon(DocumentTextIcon)
        .child(
          S.documentTypeList("post")
            .title("Blog posts")
            .defaultOrdering([{ field: "publishedAt", direction: "desc" }])
        ),

      S.divider(),

      // Drag to reorder: the careers page lists open roles in this order
      orderableDocumentListDeskItem({ type: "jobOpening", title: "Job openings", icon: CaseIcon, S, context }),
      inbox(S, "jobApplication", "Applications", "New applications", UserIcon),
    ]);
