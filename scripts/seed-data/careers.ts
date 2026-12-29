/* Seed data: the job openings as they were hard-coded before the CMS.
   Imported once by scripts/seed-sanity.ts; edit roles in the studio now. */

export type Opening = {
  id: string;
  title: string;
  team: string;
  location: string;
  type: "Full-time" | "Part-time" | "Internship";
  summary: string;
  responsibilities: string[];
  requirements: string[];
  askExperience?: boolean;
};

export const openings: Opening[] = [
  {
    id: "student-counsellor",
    title: "Student Counsellor",
    team: "Counselling",
    location: "Valanchery and Manjeri",
    type: "Full-time",
    summary: "Guide students and their families from the first conversation to the right course, university and country.",
    responsibilities: [
      "Hold one-on-one counselling sessions with students and parents",
      "Shortlist courses and universities that match each student's profile and goals",
      "Explain entry requirements, intakes, costs and scholarship options clearly",
      "Follow up with students through their applications",
    ],
    requirements: [
      "Confident speaking with students and parents",
      "A genuine interest in international education",
      "Freshers and experienced counsellors are both welcome",
    ],
    askExperience: true,
  },
  {
    id: "team-leader",
    title: "Team Leader",
    team: "Counselling",
    location: "Valanchery and Manjeri",
    type: "Full-time",
    summary: "Lead a team of counsellors and keep every student's journey on track, from enquiry to visa.",
    responsibilities: [
      "Lead, train and support a team of student counsellors",
      "Set targets and keep track of the team's enquiries and applications",
      "Step in on complex student cases and important family conversations",
      "Work with the applications and visa team to meet every deadline",
    ],
    requirements: [
      "Experience in the study abroad / overseas education field",
      "Confident leading a team and speaking with students and parents",
      "Organised, with an eye for detail",
    ],
    askExperience: true,
  },
];
