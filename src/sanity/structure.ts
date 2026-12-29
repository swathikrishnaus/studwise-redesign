import type { StructureResolver } from "sanity/structure";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import { CaseIcon } from "@sanity/icons/Case";
import { CommentIcon } from "@sanity/icons/Comment";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { HomeIcon } from "@sanity/icons/Home";
import { InboxIcon } from "@sanity/icons/Inbox";
import { UserIcon } from "@sanity/icons/User";

/** The studio's left-hand menu, grouped the way the team works:
    testimonials, the blog, and careers with incoming applications. */
export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("Studwise")
    .items([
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
      S.listItem()
        .title("Applications")
        .icon(InboxIcon)
        .child(
          S.list()
            .title("Applications")
            .items([
              S.listItem()
                .title("New")
                .icon(InboxIcon)
                .child(
                  S.documentList()
                    .title("New applications")
                    .schemaType("jobApplication")
                    .filter('_type == "jobApplication" && status == "new"')
                    .defaultOrdering([{ field: "submittedAt", direction: "desc" }])
                ),
              S.listItem()
                .title("All applications")
                .icon(UserIcon)
                .child(
                  S.documentList()
                    .title("All applications")
                    .schemaType("jobApplication")
                    .filter('_type == "jobApplication"')
                    .defaultOrdering([{ field: "submittedAt", direction: "desc" }])
                ),
            ])
        ),
    ]);
