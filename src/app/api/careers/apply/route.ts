/* ==========================================================================
   POST /api/careers/apply — job applications from the careers page
   ==========================================================================
   1. Checks the answers and the resume (type, size and actual contents).
   2. Saves the resume and the application in Sanity, where the team reviews
      them (studio → Applications). Application IDs start with
      "applications.", which Sanity never returns to public (unsigned)
      requests, so applicants' details stay private.
   3. Emails the team, with the resume attached, if email is set up.
   ========================================================================== */

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { experienceLevels } from "@/data/careers";
import { headerContact } from "@/data/navigation";
import { SITE_URL } from "@/lib/constants";
import { getWriteClient } from "@/sanity/lib/writeClient";
import { client } from "@/sanity/lib/client";
import { OPENING_FOR_APPLICATION_QUERY } from "@/sanity/queries";
import { sendApplicationEmail } from "./email";

/** Must match MAX_MB in components/careers/CareersBoard.tsx. Hosting
    platforms cap request bodies (Vercel at 4.5 MB), so stay under that. */
const MAX_BYTES = 4 * 1024 * 1024;

/** Accepted resume formats, recognised by their first bytes rather than by
    the file name, which anyone can change */
const FORMATS = [
  { ext: "pdf", type: "application/pdf", magic: [0x25, 0x50, 0x44, 0x46] }, // %PDF
  { ext: "docx", type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", magic: [0x50, 0x4b, 0x03, 0x04] }, // zip
  { ext: "doc", type: "application/msword", magic: [0xd0, 0xcf, 0x11, 0xe0] }, // OLE
];

const text = (max: number) => z.string().trim().max(max);

const Application = z.object({
  opening: text(80).min(1),
  name: text(120).min(2, "Please enter your full name."),
  email: z.string().trim().max(200).pipe(z.email("Please enter a valid email address.")),
  phone: text(30).regex(/^[+\d][\d\s()-]{6,}$/, "Please enter a valid phone number."),
  experience: z.enum(experienceLevels).optional(),
  employment: z.enum(["current", "previous"]).optional(),
  consultancy: text(120).optional(),
  designation: text(120).optional(),
  note: text(3000).optional(),
});

const fail = (status: number, error: string) => Response.json({ error }, { status });

/* A light brake on repeated submissions from one address. It lives in the
   server's memory, so it resets on deploys and isn't shared between server
   instances: enough to slow down a script, not a guarantee. */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > MAX_PER_WINDOW;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (tooMany(ip)) return fail(429, "Too many applications from your connection. Please wait a few minutes.");

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "We couldn't read the form.");
  }

  // Spam trap: the "website" field is hidden from people. Bots that fill it
  // in are told it worked, so they don't retry.
  if (String(form.get("website") ?? "")) return Response.json({ ok: true });

  // Empty optional fields arrive as "", which should count as missing
  const fields = Object.fromEntries(
    [...form.entries()].filter(([, v]) => typeof v === "string" && v.trim() !== "")
  );
  const parsed = Application.safeParse(fields);
  if (!parsed.success) return fail(400, parsed.error.issues[0]?.message ?? "Please check the form.");
  const answers = parsed.data;

  // The resume
  const resume = form.get("resume");
  if (!(resume instanceof File) || resume.size === 0) return fail(400, "Please attach your resume.");
  if (resume.size > MAX_BYTES) return fail(400, "Please choose a resume under 4 MB.");
  const bytes = Buffer.from(await resume.arrayBuffer());
  const format = FORMATS.find((f) => f.magic.every((b, i) => bytes[i] === b));
  if (!format) return fail(400, "Please attach your resume as a PDF or Word document.");

  // The role must exist and still be open
  const opening = await client.fetch<{ _id: string; title: string; askExperience: boolean } | null>(
    OPENING_FOR_APPLICATION_QUERY,
    { id: answers.opening },
    { cache: "no-store" }
  );
  if (!opening) return fail(400, "This role is no longer open.");
  if (opening.askExperience) {
    if (!answers.experience) return fail(400, "Please choose your study abroad experience.");
    if (answers.experience !== "Fresher" && (!answers.consultancy || !answers.designation))
      return fail(400, "Please tell us your consultancy and designation.");
  }
  // Only keep the experience answers for roles that ask for them
  const experience = opening.askExperience
    ? {
        experience: answers.experience,
        ...(answers.experience !== "Fresher" && {
          employment: answers.employment ?? "current",
          consultancy: answers.consultancy,
          designation: answers.designation,
        }),
      }
    : {};

  const safeName = answers.name.replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "applicant";
  const filename = `${safeName}-resume.${format.ext}`;

  let id: string;
  try {
    const sanity = getWriteClient();
    const asset = await sanity.assets.upload("file", bytes, { filename, contentType: format.type });
    const doc = await sanity.create({
      _id: `applications.${randomUUID()}`,
      _type: "jobApplication",
      status: "new",
      role: opening.title,
      opening: { _type: "reference", _ref: opening._id, _weak: true },
      name: answers.name,
      email: answers.email,
      phone: answers.phone,
      ...experience,
      note: answers.note,
      resume: { _type: "file", asset: { _type: "reference", _ref: asset._id } },
      submittedAt: new Date().toISOString(),
    });
    id = doc._id;
  } catch (error) {
    console.error("[careers] Could not save application", error);
    return fail(503, "We couldn't send your application just now.");
  }

  // The application is saved; a failed email shouldn't fail the request
  try {
    await sendApplicationEmail({
      to: process.env.CAREERS_NOTIFY_EMAIL || headerContact.email,
      role: opening.title,
      answers: { ...answers, ...experience },
      resume: { filename, content: bytes },
      studioUrl: `${SITE_URL}/studio/intent/edit/id=${id};type=jobApplication`,
    });
  } catch (error) {
    console.error("[careers] Application saved, but the email failed", error);
  }

  return Response.json({ ok: true });
}
