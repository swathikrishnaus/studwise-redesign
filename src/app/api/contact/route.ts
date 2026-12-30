/* ==========================================================================
   POST /api/contact — enquiries from the website's forms
   ==========================================================================
   Two forms send here: the contact page form ("contact") and the "Talk to
   an advisor" form on the homepage, About, Testimonials and the popup
   ("advisor").
   1. Checks the answers.
   2. Saves the enquiry in the "Studwise Private" Sanity project, where the
      team follows it up (studio → Enquiries & applications). Its dataset is
      private and only admins are members, so visitors' details can't be read
      through any public API, and editors can't see them.
   3. Emails the team, if email is set up.
   ========================================================================== */

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { destinations, intakes } from "@/data/consultation";
import { SITE_URL } from "@/lib/constants";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { sendTeamEmail } from "@/lib/teamEmail";
import { getContact } from "@/sanity/content";
import { getPrivateWriteClient } from "@/sanity/lib/privateWriteClient";

const text = (max: number) => z.string().trim().max(max);

const shared = {
  name: text(120).min(2, "Please enter your full name."),
  phone: text(30).regex(/^[+\d][\d\s()-]{6,}$/, "Please enter a valid phone number."),
  /** The page the form was on, e.g. "/study-destinations/uk" */
  page: text(200).optional(),
  // Spam trap: hidden from people, so only bots fill it in
  website: z.string().optional(),
};

const Enquiry = z.discriminatedUnion("form", [
  z.object({
    form: z.literal("contact"),
    ...shared,
    email: z.string().trim().max(200).pipe(z.email("Please enter a valid email address.")),
    message: text(3000).min(1, "Please tell us how we can help."),
  }),
  z.object({
    form: z.literal("advisor"),
    ...shared,
    destination: z.enum(destinations, "Please choose where you'd like to study."),
    intake: z.enum(intakes, "Please choose when you plan to start."),
  }),
]);

const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Up to 5 enquiries per address every 10 minutes */
const tooMany = rateLimit({ windowMs: 10 * 60 * 1000, max: 5 });

export async function POST(request: Request) {
  if (tooMany(clientIp(request))) return fail(429, "Too many messages from your connection. Please wait a few minutes.");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "We couldn't read the form.");
  }

  const parsed = Enquiry.safeParse(body);
  if (!parsed.success) return fail(400, parsed.error.issues[0]?.message ?? "Please check the form.");
  const { website, ...enquiry } = parsed.data;
  // Bots that fill in the trap are told it worked, so they don't retry
  if (website) return Response.json({ ok: true });

  let id: string;
  try {
    const doc = await getPrivateWriteClient().create<Record<string, unknown>>({
      _id: `enquiries.${randomUUID()}`,
      _type: "enquiry",
      status: "new",
      ...enquiry,
      submittedAt: new Date().toISOString(),
    });
    id = doc._id;
  } catch (error) {
    console.error("[contact] Could not save enquiry", error);
    return fail(503, "We couldn't send your message just now.");
  }

  // The enquiry is saved; a failed email shouldn't fail the request
  try {
    const lines =
      enquiry.form === "contact"
        ? [`Name: ${enquiry.name}`, `Email: ${enquiry.email}`, `Phone: ${enquiry.phone}`, `\n${enquiry.message}`]
        : [`Name: ${enquiry.name}`, `WhatsApp: ${enquiry.phone}`, `Destination: ${enquiry.destination}`, `Intake: ${enquiry.intake}`];
    await sendTeamEmail({
      to: (await getContact()).notifyEmail,
      replyTo: enquiry.form === "contact" ? enquiry.email : undefined,
      subject:
        enquiry.form === "contact"
          ? `New enquiry — ${enquiry.name}`
          : `Advisor request: ${enquiry.destination}, ${enquiry.intake} — ${enquiry.name}`,
      text: [
        ...lines,
        enquiry.page && `\nSent from ${SITE_URL}${enquiry.page}`,
        `\nFollow it up and set its status in the studio:\n${SITE_URL}/studio/private/intent/edit/id=${id};type=enquiry`,
      ]
        .filter(Boolean)
        .join("\n"),
    });
  } catch (error) {
    console.error("[contact] Enquiry saved, but the email failed", error);
  }

  return Response.json({ ok: true });
}
