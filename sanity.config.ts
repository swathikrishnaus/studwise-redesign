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

/** Created by the careers form, not by hand */
const WEBSITE_ONLY = new Set(["jobApplication"]);

export default defineConfig({
  name: "studwise",
  title: "Studwise",
  basePath: "/studio",
  projectId,
  dataset,
  schema: { types: schemaTypes },
  plugins: [
    structureTool({ structure }),
    // GROQ playground, for developers ("Vision" tab)
    visionTool({ defaultApiVersion: apiVersion }),
  ],
  document: {
    newDocumentOptions: (prev) => prev.filter((item) => !WEBSITE_ONLY.has(item.templateId)),
    actions: (prev, { schemaType }) =>
      WEBSITE_ONLY.has(schemaType) ? prev.filter(({ action }) => action !== "duplicate") : prev,
  },
});
