import "server-only";
import { createClient } from "next-sanity";
import { apiVersion, privateDataset, privateProjectId } from "../env";

/** Saves enquiries and job applications in the "Studwise Private" project.
    Its token is secret and only has access to that project, so it must never
    reach the browser: "server-only" makes the build fail if a client
    component imports this file. The website never reads private documents;
    the team reads them in the studio. */
export function getPrivateWriteClient() {
  const token = process.env.SANITY_PRIVATE_WRITE_TOKEN;
  if (!token) throw new Error("Missing environment variable SANITY_PRIVATE_WRITE_TOKEN");
  return createClient({ projectId: privateProjectId, dataset: privateDataset, apiVersion, token, useCdn: false });
}
