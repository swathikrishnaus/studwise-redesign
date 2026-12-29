import "server-only";
import { Resend } from "resend";

type ApplicationEmail = {
  to: string;
  role: string;
  answers: {
    name: string;
    email: string;
    phone: string;
    experience?: string;
    employment?: string;
    consultancy?: string;
    designation?: string;
    note?: string;
  };
  resume: { filename: string; content: Buffer };
  studioUrl: string;
};

/** Emails the team about a new application, through Resend (resend.com).
    Skipped when RESEND_API_KEY isn't set: applications are still saved in
    the studio either way. */
export async function sendApplicationEmail({ to, role, answers, resume, studioUrl }: ApplicationEmail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;

  const lines = [
    `Role: ${role}`,
    `Name: ${answers.name}`,
    `Email: ${answers.email}`,
    `Phone: ${answers.phone}`,
    answers.experience && `Study abroad experience: ${answers.experience}`,
    answers.consultancy && `${answers.employment === "previous" ? "Last worked at" : "Currently working at"}: ${answers.consultancy}`,
    answers.designation && `Designation: ${answers.designation}`,
    answers.note && `\n${answers.note}`,
    `\nThe resume is attached. Review the application and set its status in the studio:\n${studioUrl}`,
  ].filter(Boolean);

  const { error } = await new Resend(key).emails.send({
    // Until the studwise.in domain is verified in Resend, only the Resend
    // test address can send, and only to the Resend account's own email
    from: process.env.RESEND_FROM_EMAIL || "Studwise Careers <onboarding@resend.dev>",
    to,
    replyTo: answers.email,
    subject: `New application: ${role} — ${answers.name}`,
    text: lines.join("\n"),
    attachments: [{ filename: resume.filename, content: resume.content }],
  });
  if (error) throw new Error(`${error.name}: ${error.message}`);
}
