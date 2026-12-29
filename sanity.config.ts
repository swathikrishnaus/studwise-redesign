/* ==========================================================================
   Sanity Studio — the content editor at studwise.in/studio
   ==========================================================================
   Served by app/studio/[[...tool]]/page.tsx. Two workspaces, switched from
   the top-left menu:
   - "Website content" (/studio/content): the "Studwise" project. Admins and
     editors; what editors may change is set in src/sanity/roles.ts.
   - "Enquiries & applications" (/studio/private): the "Studwise Private"
     project. Admins only: editors aren't members, so Sanity refuses them.
   Login is email and password only, and only for invited members. Content
   types are in src/sanity/schemaTypes, the menus in src/sanity/structure.ts.
   ========================================================================== */

"use client";

import { defineConfig } from "sanity";
import type { AuthConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { media } from "sanity-plugin-media";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { HomeIcon } from "@sanity/icons/Home";
import { apiVersion, dataset, privateDataset, privateProjectId, projectId } from "./src/sanity/env";
import { ADMIN_ONLY_TYPES, isAdmin } from "./src/sanity/roles";
import { contentSchemaTypes, privateSchemaTypes } from "./src/sanity/schemaTypes";
import { contentStructure, privateStructure } from "./src/sanity/structure";

/** Email and password only: the other sign-in options are hidden */
const auth: AuthConfig = {
  redirectOnSingle: false,
  providers: (prev) => prev.filter((provider) => provider.name === "sanity"),
};

/** One document each, opened from the menu: never created, duplicated or deleted */
const SINGLETONS = new Set(["contactDetails"]);
const SINGLETON_ACTIONS = new Set(["publish", "discardChanges", "restore"]);

export default defineConfig([
  {
    name: "content",
    title: "Website content",
    subtitle: "Blog, testimonials, spotlights",
    icon: HomeIcon,
    basePath: "/studio/content",
    projectId,
    dataset,
    auth,
    schema: {
      types: contentSchemaTypes,
      // Hide singletons from the global "Create" menu
      templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.has(schemaType)),
    },
    plugins: [
      structureTool({ structure: contentStructure }),
      // Shared image library ("Media" tab): upload once, reuse anywhere
      media(),
      // GROQ playground, for developers ("Vision" tab)
      visionTool({ defaultApiVersion: apiVersion }),
    ],
    // Editors don't get the developer tool
    tools: (prev, { currentUser }) => (isAdmin(currentUser) ? prev : prev.filter((tool) => tool.name !== "vision")),
    document: {
      newDocumentOptions: (prev, { currentUser }) =>
        prev.filter(
          (item) => !SINGLETONS.has(item.templateId) && (isAdmin(currentUser) || !ADMIN_ONLY_TYPES.has(item.templateId))
        ),
      actions: (prev, { schemaType, currentUser }) => {
        // Admin-only documents: editors get no actions (and the form is read-only)
        if (ADMIN_ONLY_TYPES.has(schemaType) && !isAdmin(currentUser)) return [];
        if (SINGLETONS.has(schemaType)) return prev.filter(({ action }) => action && SINGLETON_ACTIONS.has(action));
        return prev;
      },
    },
  },
  {
    name: "private",
    title: "Enquiries & applications",
    subtitle: "Private: admins only",
    icon: EnvelopeIcon,
    basePath: "/studio/private",
    projectId: privateProjectId,
    dataset: privateDataset,
    auth,
    schema: {
      types: privateSchemaTypes,
      // Created by the website's forms, never by hand
      templates: () => [],
    },
    plugins: [structureTool({ structure: privateStructure })],
    document: {
      newDocumentOptions: () => [],
      actions: (prev) => prev.filter(({ action }) => action !== "duplicate"),
    },
  },
]);
