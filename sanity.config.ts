/* ==========================================================================
   Sanity Studio — the content editor at studwise.in/studio
   ==========================================================================
   Served by app/studio/[[...tool]]/page.tsx. Content types are defined in
   src/sanity/schemaTypes, the left-hand menu in src/sanity/structure.ts.
   ========================================================================== */

"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schemaTypes } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";

/** Created by the website's forms, not by hand */
const WEBSITE_ONLY = new Set(["jobApplication", "enquiry"]);
/** One document each, opened from the menu: never created, duplicated or deleted */
const SINGLETONS = new Set(["contactDetails"]);
const SINGLETON_ACTIONS = new Set(["publish", "discardChanges", "restore"]);

export default defineConfig({
  name: "studwise",
  title: "Studwise",
  basePath: "/studio",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // Hide singletons from the global "Create" menu
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.has(schemaType)),
  },
  plugins: [
    structureTool({ structure }),
    // GROQ playground, for developers ("Vision" tab)
    visionTool({ defaultApiVersion: apiVersion }),
  ],
  document: {
    newDocumentOptions: (prev) => prev.filter((item) => !WEBSITE_ONLY.has(item.templateId) && !SINGLETONS.has(item.templateId)),
    actions: (prev, { schemaType }) => {
      if (SINGLETONS.has(schemaType)) return prev.filter(({ action }) => action && SINGLETON_ACTIONS.has(action));
      if (WEBSITE_ONLY.has(schemaType)) return prev.filter(({ action }) => action !== "duplicate");
      return prev;
    },
  },
});
