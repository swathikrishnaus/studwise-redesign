import "server-only";
import { Resend } from "resend";

type TeamEmail = {
  to: string;
  subject: string;
  text: string;
  /** The visitor's email, so the team can answer with Reply */
  replyTo?: string;
  attachments?: { filename: string; content: Buffer }[];
};

/** Emails the Studwise team through Resend (resend.com). Skipped when
    RESEND_API_KEY isn't set: what the website's forms send is saved in the
    studio either way. */
export async function sendTeamEmail({ to, subject, text, replyTo, attachments }: TeamEmail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;

  const { error } = await new Resend(key).emails.send({
    // Until the studwise.in domain is verified in Resend, only the Resend
    // test address can send, and only to the Resend account's own email
    from: process.env.RESEND_FROM_EMAIL || "Studwise Website <onboarding@resend.dev>",
    to,
    replyTo,
    subject,
    text,
    attachments,
  });
  if (error) throw new Error(`${error.name}: ${error.message}`);
}
