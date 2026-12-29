import "server-only";
import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "../env";

/** Writes to Sanity (job applications). Uses a secret token with Editor
    rights, so it must never reach the browser: "server-only" makes the
    build fail if a client component imports this file. */
export function getWriteClient() {
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!token) throw new Error("Missing environment variable SANITY_API_WRITE_TOKEN");
  return createClient({ projectId, dataset, apiVersion, token, useCdn: false });
}
