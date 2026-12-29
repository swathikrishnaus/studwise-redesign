# Content management (Sanity CMS)

The website's content and what visitors send through its forms are managed in
**Sanity**, a hosted CMS. The editor (the "studio") is built into the website
at **`/studio`** — `http://localhost:3000/studio` locally, `https://studwise.in/studio`
live. Everything else on the site is still written in code (`src/data`).

It uses **two Sanity projects**, which the studio switches between (top-left
menu):

| Studio area | Sanity project | Holds | Who |
| --- | --- | --- | --- |
| **Website content** (`/studio/content`) | "Studwise" (`owqv7hlo`), public dataset | Blog posts, testimonials, universities, student spotlights, job openings, contact details, the media library | Admins and editors |
| **Enquiries & applications** (`/studio/private`) | "Studwise Private" (`9pf6bxa4`), **private** dataset | Contact page messages, "Talk to an advisor" requests, job applications and resumes | Admins only |

| Section | Where in the studio | Shows on |
| --- | --- | --- |
| Blog | Website content → Blog posts | Homepage "From the blog", `/blog`, `/blog/<slug>`, country pages ("UK news"), sitemap |
| Testimonials | Website content → Testimonials, Universities | Homepage carousel, `/testimonials` |
| Student spotlights | Website content → Student spotlights | Homepage "Student spotlight" |
| Images | Website content → **Media** tab | Wherever an image is used |
| Careers | Website content → Job openings (admins) | `/careers` |
| Contact details | Website content → Contact details (admins) | Header, footer, every phone/email/WhatsApp button, homepage and About offices, `/contact`, legal pages |
| Enquiries | Enquiries & applications → Enquiries | Studio only (private) |
| Applications | Enquiries & applications → Applications | Studio only (private) |

---

## Roles and permissions

There are two roles, using Sanity's built-in project roles:

| | **Admin** (Sanity "Administrator") | **Editor** (Sanity "Editor") |
| --- | --- | --- |
| Blog, testimonials, universities, student spotlights | Create, edit, publish | Create, edit, publish |
| Media library | Yes | Yes |
| Job openings, contact details | Create, edit, publish | Hidden and read-only (see the limitation below) |
| Enquiries, applications, resumes | Yes | **No access** |
| Vision (developer query tool) | Yes | Hidden |
| Invite and manage users | Yes | No |

**How private data is protected.** Enquiries and applications are in the
"Studwise Private" project. Its dataset is private, so nothing in it (documents
or the list of uploaded files) can be read without logging in, and **only admins
are members**: Sanity itself refuses editors, whatever tool they use. The
website never reads from that project; its forms can only add new submissions,
through a secret token kept on the server.

- *Resume files:* on the current Sanity plan, an uploaded file's direct link
  works for anyone who has that exact link (like an "anyone with the link"
  share). The links are long random strings, are never shown on the website,
  and appear only in the private studio area and the team's notification
  email. Nobody can list or search for them. Making files require a login
  needs Sanity's Enterprise plan or a separate file service.

**Limitation: job openings and contact details.** Sanity's built-in Editor role
can change every content type in the "Studwise" project. Job openings and
contact details are restricted for editors **in the studio only**: they're
hidden from the menu and "Create" list, and open read-only without Publish or
Delete buttons. An editor using Sanity's API directly could still change them.
This is accepted for now because both are public content. A hard lock needs
Sanity's custom roles (a higher plan); the studio rule is in
`src/sanity/roles.ts`.

### Managing users (admins)

Only invited people can sign in; there is no open registration. The studio
login is **email and password only**.

- **Invite someone**: in the studio, your avatar (top right) → *Invite members*,
  or sanity.io/manage → project → *Members* → *Invite*. Choose the role:
  *Editor* for content editors, *Administrator* for admins. The invitee opens
  the email, creates a Sanity account with email and password, and signs in at
  `/studio`.
- **Admins need both projects**: invite admins to "Studwise" **and**
  "Studwise Private" as *Administrator*. **Never invite editors to "Studwise
  Private".**
- **Access requests**: someone without access can click *Request access*
  (an editor opening the private area sees this). Admins get the request at
  sanity.io/manage and can decline it.
- **Remove someone**: sanity.io/manage → project → *Members* → remove, in both
  projects.

---

## For editors

Sign in at `/studio` with your email and password. Changes are only seen on
the website after you press **Publish**; they appear within a few seconds.

**Images and the media library**: the **Media** tab holds every image
uploaded to the website. Upload once (several at a time is fine), add a title,
alt text and tags, then reuse it anywhere: in an image field, click *Select*
→ *Media* to pick from the library instead of uploading again. Each image
shows where it's used. Sanity won't delete an image that's still in use.

**Add a testimonial**: Testimonials → **+** (top right). Upload or pick the
photo, then click the crop icon on it and drag the circle onto the student's
face, so the face stays in frame on round and tall cards. Pick the university
(add it under Universities first if it's new). Publish.
- *Show on the homepage*: adds it to the homepage carousel. Turn it off for
  reviews that mention another company.
- *Featured story*: shows it large at the top of `/testimonials`. The
  *highlighted phrase* must be copied exactly from the review.
- **Order**: drag testimonials up and down in the list. The website uses
  the same order.

**Add a student spotlight**: Student spotlights → **+**. Add the first name,
the photo (use the crop icon to keep the student in frame), a short
description of the photo for screen readers, and a one- or two-sentence
caption. Country, course and university are optional: they appear on the
homepage once filled in ("Graduation day" shows until a country is added).
Drag to reorder. With none published, the section is left out of the homepage.

**Write a blog post**: Blog posts → **+**. Fill in the title, click *Generate*
next to the URL, write the article (use *Heading* for sections: they make the
table of contents). On the *Card & cover* tab pick a topic and a one-word
cover word (usually the country). For news, list the official sources. Publish.
- Don't change a post's URL after publishing: links to it would break.
- Unpublish (⋯ menu → Unpublish) to take a post down without deleting it.

## For admins

**Post a job**: Website content → Job openings → **+**. Turn on *Ask about
consultancy experience* for counselling roles. To close a role, turn off
*Accepting applications* (it disappears from the site; its applications keep
the job's ID). Drag to reorder.

**Change a phone number, email or office**: Website content → Contact details.
The first phone number and email are the main ones (call buttons, footer).
*WhatsApp number* is the chat every WhatsApp button opens. Offices and FAQs
have their own tabs. Publish, and the whole site updates. A field left empty
falls back to the original details, so the site never shows a blank number.

**Answer enquiries**: switch to *Enquiries & applications* → Enquiries → New.
Each one shows which form it came from (*Contact page* or *Talk to an
advisor*), the page it was sent from and the student's details. Advisor
requests have the student's WhatsApp number, destination and intake. Set the
*Status* (Contacted, Became a student, Closed) and add *Team notes*; moving it
out of "New" removes it from the New list. If email is set up, every enquiry is
also emailed to the address in Contact details → *Send new enquiries to*.

**Review applications**: *Enquiries & applications* → Applications → New. Each
one has the applicant's answers and resume (click the file to download). Set
the *Status* and add *Team notes*. If email is set up, every application is
also emailed to the team with the resume attached.

---

## One-time setup (developer)

Already done if `.env.local` has both project IDs. For a fresh setup:

1. **Log in and create the projects**
   ```bash
   npx sanity login
   npx sanity projects create "Studwise" --dataset production --dataset-visibility public
   npx sanity projects create "Studwise Private" --dataset production --dataset-visibility private
   ```
   Note both project IDs.
2. **Environment**: copy `.env.example` to `.env.local` and fill in both
   projects' IDs and datasets.
3. **Forms token** (private project only, so it can't touch website content):
   `npx sanity tokens add "Website (forms)" -p <private id> --role editor`
   → put it in `SANITY_PRIVATE_WRITE_TOKEN`. The website needs no token for
   the content project: it only reads published content.
4. **CORS** (lets the studio run on these addresses), for **both** projects
   (`-p <id>`):
   ```bash
   npx sanity cors add http://localhost:3000 --credentials -p <id>
   npx sanity cors add https://studwisein.vercel.app --credentials -p <id>
   npx sanity cors add https://studwise.in --credentials -p <id>
   npx sanity cors add https://www.studwise.in --credentials -p <id>
   ```
5. **Import the existing content**: `npm run seed`. This uploads the photos
   and creates every testimonial, spotlight, post and job opening, and the
   contact details if missing. Re-running it overwrites those documents with
   the original versions (except contact details), so don't run it against the
   live dataset once editors have started.
6. **Invite the team** (see *Managing users*).

### Going live (Vercel)

1. Add every variable from `.env.local` under Vercel → Project → Settings →
   Environment Variables (Production and Preview). Mark
   `SANITY_PRIVATE_WRITE_TOKEN` and `SANITY_REVALIDATE_SECRET` as sensitive.
2. Generate the revalidation secret: `openssl rand -hex 32` → put it in
   `SANITY_REVALIDATE_SECRET` (in Vercel and `.env.local`).
3. Create the webhook on the **"Studwise"** project, so published changes reach
   the site immediately: sanity.io/manage → project → API → Webhooks →
   *Create webhook*:
   - URL: `https://studwise.in/api/revalidate` (currently
     `https://studwisein.vercel.app/api/revalidate`, until the domain moves)
   - Dataset: `production`, Trigger on: Create, Update, Delete
   - Filter: `_type in ["testimonial", "university", "studentSpotlight", "post", "jobOpening", "contactDetails"]`
   - Projection: `{_type}`
   - HTTP method: POST, API version: `v2025-02-19` or later
   - Secret: the same `SANITY_REVALIDATE_SECRET`

   Without the webhook the site still updates, but only every 10 minutes.
   The private project needs no webhook: nothing from it is on the website.

### Enquiry and application emails (optional)

Enquiries and applications are always saved in the studio. To also email them:
1. Create an account at resend.com and an API key → `RESEND_API_KEY`.
2. Add the `studwise.in` domain in Resend and the DNS records it shows, then
   set `RESEND_FROM_EMAIL="Studwise Website <website@studwise.in>"`.
   Until the domain is verified, Resend only delivers to the email address
   the Resend account was created with.
3. Emails go to Contact details → *Send new enquiries to* in the studio.
   Optional: `CAREERS_NOTIFY_EMAIL` sends job applications somewhere else.

### Backups

Sanity keeps history for every document, but take a full export now and then
(and before big changes):
- Website content: `npm run backup:cms` → `backups/production.tar.gz`
- Enquiries and applications: `npm run backup:private` → `backups/private.tar.gz`.
  **This file contains personal data and resumes**: keep it somewhere private
  and delete old copies.

Both are git-ignored. Restore with
`npx sanity datasets import <file> --dataset production --replace` (add
`-p 9pf6bxa4` for the private project).

---

## How it works (for developers)

```
sanity.config.ts            Studio config: two workspaces, email/password login,
                            role rules, media library
sanity.cli.ts               CLI config (reads .env.local; defaults to "Studwise")
src/app/studio/[[...tool]]  Serves the studio at /studio
src/app/(site)/             The website; its layout adds header/footer/loader
src/sanity/
  env.ts                    Both projects' IDs and datasets, API version
  roles.ts                  Admin/editor rules (and the limitation above)
  schemaTypes/              Content types. contentSchemaTypes: testimonial,
                            university, studentSpotlight, post, blockContent
                            (article editor), jobOpening, contactDetails (one
                            document). privateSchemaTypes: enquiry, jobApplication
  structure.ts              Studio menus: role-aware content menu, private menu
  queries.ts                GROQ queries (published content only)
  content.ts                getTestimonials(), getSpotlightStudents(),
                            getPostSummaries(), getPost(), getOpenings(),
                            getContact(): fetch + shape for components
  lib/client.ts             Read client ("Studwise", published content)
  lib/privateWriteClient.ts Write client for "Studwise Private" (server-only, token)
  lib/fetch.ts              Cached fetch with tags (10-minute fallback)
  lib/image.ts              Image URLs, hotspot → CSS object-position
src/app/api/revalidate      Webhook target: clears cache tags on publish
src/app/api/careers/apply   Careers form: validates, stores (private), emails
src/app/api/contact         Contact + advisor forms: validates, stores (private), emails
src/components/layout/
  ContactProvider.tsx       Contact details for client components (useContact)
src/lib/rateLimit.ts        Per-IP limit shared by the form routes
src/lib/teamEmail.ts        Resend email shared by the form routes
scripts/seed-sanity.ts      One-off import of the old hard-coded content
scripts/seed-data/          That content, kept for re-seeding a new dataset
```

- **Data flow**: server components call `src/sanity/content.ts` and pass the
  results to client components as props. Contact details are needed almost
  everywhere, so `SiteShell` fetches them once and `ContactProvider` hands them
  to client components (`useContact()`); server components call `getContact()`.
  Client components only `import type` from `src/data/*`, so no Sanity code or
  token reaches the browser (`server-only` enforces this at build time).
- **Forms**: the browser posts to the website's own API routes, never to
  Sanity. The routes validate, then write to "Studwise Private" with
  `SANITY_PRIVATE_WRITE_TOKEN`. Applications keep the job's ID (`openingId`) as
  text, because a document can't reference one in another project.
- **Caching**: every fetch is tagged by content type (`testimonial`,
  `spotlight`, `post`, `jobOpening`, `contact`) and cached by Next.js. The
  webhook calls `revalidateTag`; a 10-minute `revalidate` is the fallback. New
  blog posts render on their first visit (no rebuild needed).
- **Spam**: every form has a hidden honeypot field and a per-IP limit (5 per
  10 minutes, in memory). The careers form also checks the resume's actual
  bytes and a 4 MB limit (Vercel rejects request bodies over 4.5 MB).
- **Changing a schema**: edit `src/sanity/schemaTypes` (add new types to the
  right list in `index.ts`), then update `queries.ts` and `content.ts` if the
  website should use the new field. The studio redeploys with the website.
  Removing or renaming a field doesn't touch existing content; migrate it with
  `npx sanity migrations`.
