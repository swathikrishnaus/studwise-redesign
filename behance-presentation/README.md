# Studwise — Behance case study

A self-contained presentation workspace inside the Studwise repo. It only reads the
running website; nothing in `src/` or `public/` is changed. Its tools (Playwright,
sharp) are its own (`behance-presentation/package.json`), so the site's
dependencies are untouched.

```
behance-presentation/
  index.html              every panel, previewable in a browser
  styles/main.css         tokens (the site's colours), Geist type scale, frames
  styles/panels.css       per-panel composition
  scripts/compose.js      builds browser/phone frames and crop windows in the page
  scripts/capture.mjs     captures the running site → assets/screenshots/
  scripts/serve.mjs       local preview server (http://127.0.0.1:4620)
  scripts/preview-panels.mjs  renders panels to PNG for a quick look
  scripts/export.mjs      exports each panel → exports/1400px and exports/2800px
  assets/fonts/           Geist (variable, latin + latin-ext)
  assets/images/          the Studwise logo (copied from public/images)
  assets/screenshots/     real screenshots of the running website
  exports/                Behance-ready JPGs + manifest.txt
```

## Setup

```bash
cd behance-presentation
npm install            # Playwright + sharp, local to this folder; uses installed Google Chrome
```

## Capture the site

Start the site first (`npm run dev` in the repo root, port 3000), then:

```bash
node scripts/capture.mjs              # everything
node scripts/capture.mjs d-home m-    # only names starting with these
```

- Desktop: 1440 × 900 at 2x. Mobile: 390 × 844 at 3x (full pages at 2x).
- `d-*` desktop, `m-*` mobile, `*-full` stitched full pages (reduced motion).
- The capture browser hides the Next.js dev-mode badge (not part of the site) and, on
  stitched full pages only, the fixed floating buttons so they don't repeat.
- The advisor form is filled with obvious sample details (“Ananya”, 98765 43210).
  Its submit is handled in the browser only, so nothing is sent. No other form
  (contact, careers) is submitted.

## Preview

```bash
node scripts/serve.mjs    # → http://127.0.0.1:4620
```

## Content notes

- Every screen is the real website, captured from the running project.
- Typography is Geist only. The site's own typeface (Google Sans) appears only inside
  screenshots.
- Figures quoted from the site (550+ students, 7+ years, 21 destinations…) are the
  site's own copy, not project results.

## Export

```bash
node scripts/export.mjs   # every section, 1400px and 2800px, verified
```

- `exports/1400px/`: cover 1400 × 1050 (4:3), sections 1400 wide.
- `exports/2800px/`: cover 2800 × 2100, sections 2800 wide (upload these).
- sRGB JPEG, 4:4:4 chroma, quality 95 (stepped down only if a file would pass 10 MB).
- Each `.panel` is screenshotted on its own in Chrome after Geist and every image have
  loaded, then re-opened and checked for dimensions, colour space, size and a pixel match
  against the lossless browser render. Results: `exports/manifest.txt`.

## Upload order on Behance

Project cover → `2800px/01-Cover.jpg` (already 4:3, so Behance needs no crop).
Project images → `2800px/02-Opening.jpg` to `2800px/17-Final-Showcase.jpg`, in filename order.

Not shown, because they aren't built: the Services and Universities index pages
("Page under construction" on the site). There is no dashboard or logged-in area.
