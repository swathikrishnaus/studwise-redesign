import "server-only";
import { sendTeamEmail } from "@/lib/teamEmail";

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

/** Emails the team about a new application, with the resume attached */
export async function sendApplicationEmail({ to, role, answers, resume, studioUrl }: ApplicationEmail) {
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

  await sendTeamEmail({
    to,
    replyTo: answers.email,
    subject: `New application: ${role} — ${answers.name}`,
    text: lines.join("\n"),
    attachments: [{ filename: resume.filename, content: resume.content }],
  });
}
