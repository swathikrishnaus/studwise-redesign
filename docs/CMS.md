# Content management (Sanity CMS)

Testimonials, blog posts, job openings, contact details, and the enquiries and
job applications sent from the website are managed in **Sanity**, a hosted CMS. The editor (the "studio") is built into the website
at **`/studio`** — `http://localhost:3000/studio` locally, `https://studwise.in/studio`
live. Everything else on the site is still written in code (`src/data`).

| Section | Where in the studio | Shows on |
| --- | --- | --- |
| Testimonials | Testimonials, Universities | Homepage carousel, `/testimonials` |
| Blog | Blog posts | Homepage "From the blog", `/blog`, `/blog/<slug>`, country pages ("UK news"), sitemap |
| Careers | Job openings | `/careers` |
| Applications | Applications → New / All | Studio only (private) |
| Contact details | Contact details (phone & email, offices, FAQs) | Header, footer, every phone/email/WhatsApp button, homepage and About offices, `/contact`, legal pages |
| Enquiries | Enquiries → New / All | Studio only (private): contact page form and every "Talk to an advisor" form |

---

## For editors

Sign in at `/studio` with the account you were invited with. Changes are
only seen on the website after you press **Publish**; they appear within a
few seconds.

**Add a testimonial**: Testimonials → **+** (top right). Upload the photo, then
click the crop icon on it and drag the circle onto the student's face, so the
face stays in frame on round and tall cards. Pick the university (add it under
Universities first if it's new). Publish.
- *Show on the homepage*: adds it to the homepage carousel. Turn it off for
  reviews that mention another company.
- *Featured story*: shows it large at the top of `/testimonials`. The
  *highlighted phrase* must be copied exactly from the review.
- **Order**: drag testimonials up and down in the list. The website uses
  the same order.

**Write a blog post**: Blog posts → **+**. Fill in the title, click *Generate*
next to the URL, write the article (use *Heading* for sections: they make the
table of contents). On the *Card & cover* tab pick a topic and a one-word
cover word (usually the country). For news, list the official sources. Publish.
- Don't change a post's URL after publishing: links to it would break.
- Unpublish (⋯ menu → Unpublish) to take a post down without deleting it.

**Post a job**: Job openings → **+**. Turn on *Ask about consultancy
experience* for counselling roles. To close a role, turn off *Accepting
applications* (it disappears from the site, and old applications keep their
link to it). Drag to reorder.

**Answer enquiries**: Enquiries → New. Each one shows which form it came
from (*Contact page* or *Talk to an advisor*), the page it was sent from and
the student's details. Advisor requests have the student's WhatsApp number,
destination and intake. Set the *Status* (Contacted, Became a student,
Closed) and add *Team notes*; moving it out of "New" removes it from the New
list. If email is set up, every enquiry is also emailed to the address in
Contact details → *Send new enquiries to*.

**Change a phone number, email or office**: Contact details. The first phone
number and email are the main ones (call buttons, footer). *WhatsApp number*
is the chat every WhatsApp button opens. Offices and FAQs have their own tabs.
Publish, and the whole site updates. A field left empty falls back to the
original details, so the site never shows a blank number.

**Review applications**: Applications → New. Each one has the applicant's
answers and resume (click the file to download). Set the *Status* and add
*Team notes*; moving it out of "New" removes it from the New list. If email is
set up, every application is also emailed to the team with the resume attached.

---

## One-time setup (developer)

Already done if `.env.local` has a project ID. For a fresh setup:

1. **Log in and create the project**
   ```bash
   npx sanity login
   npx sanity projects create "Studwise" --dataset production --dataset-visibility public
   ```
   Note the project ID it prints.
2. **Environment**: copy `.env.example` to `.env.local` and fill in
   `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET=production`.
3. **Write token** (for the careers form):
   `npx sanity tokens add "Website (careers form)" --role editor` → put it in
   `SANITY_API_WRITE_TOKEN`.
4. **CORS** (lets the studio run on these addresses):
   ```bash
   npx sanity cors add http://localhost:3000 --credentials
   npx sanity cors add https://studwise.in --credentials
   npx sanity cors add https://www.studwise.in --credentials
   ```
5. **Import the existing content**: `npm run seed`. This uploads the photos
   and creates every testimonial, post and job opening. Re-running it
   overwrites those documents with the original versions, so don't run it
   against the live dataset once editors have started.
6. **Invite the team**: sanity.io/manage → project → Members → Invite.
   Give editors the *Editor* role.

### Going live (Vercel)

1. Add every variable from `.env.local` under Vercel → Project → Settings →
   Environment Variables (Production and Preview).
2. Generate the revalidation secret: `openssl rand -hex 32` → put it in
   `SANITY_REVALIDATE_SECRET` (in Vercel and `.env.local`).
3. Create the webhook, so published changes reach the site immediately:
   sanity.io/manage → project → API → Webhooks → *Create webhook*:
   - URL: `https://studwise.in/api/revalidate`
   - Dataset: `production`, Trigger on: Create, Update, Delete
   - Filter: `_type in ["testimonial", "university", "post", "jobOpening", "contactDetails"]`
   - Projection: `{_type}`
   - HTTP method: POST, API version: `v2025-02-19` or later
   - Secret: the same `SANITY_REVALIDATE_SECRET`

   Without the webhook the site still updates, but only every 10 minutes.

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
(and before big changes): `npm run backup:cms` → `backups/production.tar.gz`
(git-ignored; keep it somewhere safe). Restore with
`npx sanity datasets import backups/production.tar.gz --dataset production --replace`.

---

## How it works (for developers)

```
sanity.config.ts            Studio config (schemas, menu, plugins)
sanity.cli.ts               CLI config (reads .env.local)
src/app/studio/[[...tool]]  Serves the studio at /studio
src/app/(site)/             The website; its layout adds header/footer/loader
src/sanity/
  env.ts                    Project ID, dataset, API version
  schemaTypes/              Content types: testimonial, university, post,
                            blockContent (article editor), jobOpening,
                            jobApplication, contactDetails (one document),
                            enquiry
  structure.ts              The studio's left-hand menu
  queries.ts                GROQ queries (published content only)
  content.ts                getTestimonials(), getPostSummaries(), getPost(),
                            getOpenings(), getContact(): fetch + shape for
                            components
  lib/client.ts             Read client
  lib/writeClient.ts        Write client (server-only, uses the token)
  lib/fetch.ts              Cached fetch with tags (10-minute fallback)
  lib/image.ts              Image URLs, hotspot → CSS object-position
src/app/api/revalidate      Webhook target: clears cache tags on publish
src/app/api/careers/apply   Careers form: validates, stores, emails
src/app/api/contact         Contact + advisor forms: validates, stores, emails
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
  to client components (`useContact()`); server components call `getContact()`. Client components only
  `import type` from `src/data/*`, so no Sanity code or token reaches the
  browser (`server-only` enforces this at build time).
- **Caching**: every fetch is tagged by content type (`testimonial`, `post`,
  `jobOpening`, `contact`) and cached by Next.js. The webhook calls `revalidateTag`;
  a 10-minute `revalidate` is the fallback. New blog posts render on their
  first visit (no rebuild needed).
- **Privacy of applications and enquiries**: the dataset is public (content
  is public anyway), but application and enquiry documents have IDs starting
  `applications.` and `enquiries.`.
  Sanity never returns documents whose ID contains a `.` to unauthenticated
  requests, so only signed-in studio users and the server token can read
  them. Resume files are stored as Sanity assets: anyone with a file's exact
  URL could download it, but the URLs are unguessable and never published.
- **Spam**: every form has a hidden honeypot field and a per-IP limit (5 per
  10 minutes, in memory). The careers form also checks the resume's actual
  bytes and a 4 MB limit (Vercel rejects request bodies over 4.5 MB).
- **Changing a schema**: edit `src/sanity/schemaTypes`, then update
  `queries.ts` and `content.ts` if the website should use the new field. The
  studio redeploys with the website. Removing or renaming a field doesn't
  touch existing content; migrate it with `npx sanity migrations`.
