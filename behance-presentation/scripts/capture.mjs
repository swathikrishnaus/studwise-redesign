// Captures the real Studwise website for the case study.
//
//   npm run dev                      (in the repo root, serves http://localhost:3000)
//   node scripts/capture.mjs         (here) everything
//   node scripts/capture.mjs d-home m-   only names starting with these
//
// Output: assets/screenshots/*.png
// Desktop: 1440 × 900 at 2x. Mobile: 390 × 844 at 3x (full pages at 2x).
//
// Only reads the site. Nothing on the site is changed; the capture browser
// hides the Next.js dev-mode badge (not part of the site) and, on stitched
// full-page captures, the fixed floating buttons so they don't repeat.
// The advisor form is filled with obvious sample details; its submit is
// handled in the browser only (no network request). No other form is sent.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = process.env.SITE || 'http://localhost:3000';
const OUT = path.join(ROOT, 'assets/screenshots');
const TMP = path.join(ROOT, `.capture-tmp/${process.pid}`);
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(TMP, { recursive: true });

const DEV_BADGE = 'nextjs-portal{display:none!important}';
const DOCK = '.fixed.right-3{display:none!important}';
const FIXED = '[aria-label="Quick links"],' + DOCK;
const only = process.argv.slice(2);
const want = (k) => !only.length || only.some((o) => k.startsWith(o));

const DESKTOP = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
const MOBILE = {
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
};
const SAMPLE = { name: 'Ananya', phone: '98765 43210' };

const browser = await chromium.launch({ channel: 'chrome' });

async function open(ctxOpts, route, { reduced = false, dock = false } = {}) {
  const ctx = await browser.newContext({ ...ctxOpts, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  ctx.setDefaultTimeout(12000);
  const p = await ctx.newPage();
  await p.goto(SITE + route, { waitUntil: 'load', timeout: 120000 });
  await p.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  // The intro loader (about 4s) sets html[data-loading] until it lifts
  await p.waitForFunction(() => !document.documentElement.dataset.loading, null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(900);
  await p.addStyleTag({ content: DEV_BADGE + (dock ? '' : DOCK) });
  return { ctx, p };
}

async function visibleImages(p) {
  await p.evaluate(async () => {
    const vis = [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
    vis.forEach((i) => { if (i.loading === 'lazy') i.loading = 'eager'; });
    await Promise.all(vis.map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 8000); }))));
  });
}

// Scrolls with the wheel so Lenis and scroll-driven sections move as they do for a visitor
const wheelTo = async (p, target) => {
  for (let i = 0; i < 80; i++) {
    const y = await p.evaluate(() => scrollY);
    if (Math.abs(y - target) < 12) break;
    await p.mouse.wheel(0, Math.max(-500, Math.min(500, target - y)));
    await p.waitForTimeout(160);
  }
  await p.waitForTimeout(1700);
};
// A heading with that text if there is one (so sidebar links of the same name are skipped), else any text
const target = async (p, text) => {
  const h = p.getByRole('heading', { name: text });
  return (await h.count()) ? h.first() : p.getByText(text, { exact: false }).first();
};
const topOf = async (p, text) => (await target(p, text)).evaluate((e) => e.getBoundingClientRect().top + scrollY);
const scrollToText = async (p, text, offset = 120) => wheelTo(p, Math.max(0, (await topOf(p, text)) - offset));
// A point inside the section that holds `text`: 0 = its top at the top of the screen, 1 = its end
const sectionAt = async (p, text, progress, offset = 0) => {
  const { top, h } = await (await target(p, text)).evaluate((e) => {
    const s = e.closest('section') || e.parentElement;
    const r = s.getBoundingClientRect();
    return { top: r.top + scrollY, h: r.height - innerHeight };
  });
  await wheelTo(p, Math.max(0, top + progress * Math.max(0, h) - offset));
};

async function shot(name, ctxOpts, route, act, { reduced = false, dock = false } = {}) {
  if (!want(name)) return;
  const { ctx, p } = await open(ctxOpts, route, { reduced, dock });
  try {
    if (act) await act(p);
    await visibleImages(p);
    await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(OUT, `${name}.png`) });
    console.log('shot', name);
  } catch (e) { console.log('FAIL', name, e.message.slice(0, 200)); }
  await ctx.close();
}

// Full page, reduced motion, rendered in clipped chunks and stitched
async function fullPage(name, ctxOpts, route, { act } = {}) {
  if (!want(name)) return;
  const { ctx, p } = await open(ctxOpts, route, { reduced: true });
  try {
    await p.addStyleTag({ content: FIXED });
    if (act) await act(p);
    await p.evaluate(() => document.querySelectorAll('img[loading=lazy]').forEach((i) => (i.loading = 'eager')));
    let H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 500) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(140); }
    await p.waitForLoadState('networkidle').catch(() => {});
    await p.evaluate(async () => {
      await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
    });
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(1500);
    H = await p.evaluate(() => document.documentElement.scrollHeight);
    const W = ctxOpts.viewport.width;
    const dpr = ctxOpts.deviceScaleFactor;
    const CH = 2000;
    const parts = [];
    for (let y = 0; y < H; y += CH) {
      const h = Math.min(CH, H - y);
      const f = path.join(TMP, `${name}-${y}.png`);
      await p.screenshot({ path: f, fullPage: true, clip: { x: 0, y, width: W, height: h } });
      parts.push({ input: f, top: y * dpr, left: 0 });
    }
    await sharp({ create: { width: W * dpr, height: H * dpr, channels: 3, background: '#fff' } })
      .composite(parts).png().toFile(path.join(OUT, `${name}.png`));
    console.log('full', name, W, 'x', H);
  } catch (e) { console.log('FAIL', name, e.message.slice(0, 200)); }
  await ctx.close();
}

// ---- actions
const form = (p) => p.locator('#consultation-panel');
async function fillAdvisor(p, root) {
  await root.getByPlaceholder('Your full name').fill(SAMPLE.name);
  await root.getByPlaceholder('WhatsApp number').fill(SAMPLE.phone);
  // The choices are radio inputs inside labels
  const uk = root.getByRole('radio', { name: 'UK', exact: true });
  if (await uk.count()) await uk.first().check({ force: true });
  await root.getByRole('radio', { name: '2027 Sep', exact: true }).first().check({ force: true });
  await p.mouse.move(5, 5);
  await p.waitForTimeout(900);
}
const hoverHeader = (label) => async (p) => {
  await p.locator('header').getByRole('button', { name: label }).first().hover().catch(async () => {
    await p.locator('header').getByText(label, { exact: true }).first().hover();
  });
  await p.waitForTimeout(1400);
};

// ---- desktop: homepage, section by section as a visitor sees it
await shot('d-home-hero', DESKTOP, '/');
await shot('d-home-form-filled', DESKTOP, '/', (p) => fillAdvisor(p, form(p)));
await shot('d-home-form-success', DESKTOP, '/', async (p) => {
  await fillAdvisor(p, form(p));
  await form(p).getByRole('button', { name: /talk to an advisor/i }).click();
  await p.waitForTimeout(1800);
});
await shot('d-home-mega-services', DESKTOP, '/', hoverHeader('Services'));
await shot('d-home-about-1', DESKTOP, '/', (p) => sectionAt(p, 'Studwise International is one', 0.3));
await shot('d-home-about-2', DESKTOP, '/', (p) => sectionAt(p, 'Studwise International is one', 0.7));
await shot('d-home-services-1', DESKTOP, '/', (p) => sectionAt(p, 'What we do', 0.2));
await shot('d-home-services-2', DESKTOP, '/', (p) => sectionAt(p, 'What we do', 0.65));
await shot('d-home-globe', DESKTOP, '/', (p) => scrollToText(p, 'Where would you like to study?', 190));
await shot('d-home-globe-uk', DESKTOP, '/', async (p) => {
  await scrollToText(p, 'Where would you like to study?', 190);
  await p.locator('section', { hasText: 'Where would you like to study?' }).getByRole('link', { name: 'UK', exact: true }).last().hover();
  await p.waitForTimeout(2600);
});
await shot('d-home-globe-head', DESKTOP, '/', (p) => scrollToText(p, 'Across The Globe', 120));
await shot('d-home-dock', DESKTOP, '/', (p) => scrollToText(p, 'Where would you like to study?', 190), { dock: true });
await shot('d-home-universities', DESKTOP, '/', (p) => scrollToText(p, 'Adding to our reputation', 200));
await shot('d-home-spotlight-1', DESKTOP, '/', (p) => sectionAt(p, 'Next Chapter', 0.05, 40));
await shot('d-home-spotlight-2', DESKTOP, '/', (p) => sectionAt(p, 'Next Chapter', 0.55, 40));
await shot('d-home-testimonials', DESKTOP, '/', (p) => scrollToText(p, 'Hear It from', 110));
await shot('d-home-blog', DESKTOP, '/', (p) => scrollToText(p, 'From the blog', 110));
await shot('d-home-offices', DESKTOP, '/', (p) => sectionAt(p, 'Head office & branch office', 0.5));
await shot('d-home-footer', DESKTOP, '/', async (p) => wheelTo(p, await p.evaluate(() => document.documentElement.scrollHeight - innerHeight)));

// ---- desktop: destinations
await shot('d-destinations-top', DESKTOP, '/study-destinations');
await shot('d-destinations-cards', DESKTOP, '/study-destinations', (p) => scrollToText(p, 'All destinations', 30));
await shot('d-destinations-compare', DESKTOP, '/study-destinations', async (p) => {
  await scrollToText(p, 'All destinations', 30);
  await p.getByRole('button', { name: 'Compare' }).first().click();
  await p.waitForTimeout(1200);
});
await shot('d-destinations-europe', DESKTOP, '/study-destinations', async (p) => {
  await scrollToText(p, 'All destinations', 30);
  await p.getByRole('button', { name: 'Europe', exact: true }).first().click();
  await p.waitForTimeout(1200);
});
await shot('d-uk-top', DESKTOP, '/study-destinations/uk');
await shot('d-uk-visa', DESKTOP, '/study-destinations/uk', (p) => scrollToText(p, 'Visa basics', 110));
await shot('d-uk-changes', DESKTOP, '/study-destinations/uk', (p) => scrollToText(p, 'Latest rule changes', 110));
await shot('d-uk-courses', DESKTOP, '/study-destinations/uk', (p) => scrollToText(p, 'Popular Master', 110));
await shot('d-dubai-dialog', DESKTOP, '/study-destinations/dubai', async (p) => {
  // The country page's own button (it carries the destination), not the footer's
  await p.locator('a[data-destination]').first().click();
  await p.waitForTimeout(1600);
});

// ---- desktop: course finder
await shot('d-courses-top', DESKTOP, '/courses');
await shot('d-courses-areas', DESKTOP, '/courses', (p) => scrollToText(p, 'Choose your area of interest', 40));
await shot('d-courses-finder', DESKTOP, '/courses', (p) => scrollToText(p, 'programs across', 30));
await shot('d-courses-filtered', DESKTOP, '/courses?area=it-data', async (p) => {
  await scrollToText(p, 'Choose your area of interest', 40);
  await p.getByRole('button', { name: 'BCom', exact: true }).first().click().catch(() => {});
  await p.waitForTimeout(1000);
  await scrollToText(p, 'I studied', 150);
});
await shot('d-courses-search', DESKTOP, '/courses', async (p) => {
  await scrollToText(p, 'programs across', 30);
  await p.getByPlaceholder(/search/i).first().fill('data');
  await p.waitForTimeout(1200);
});

// ---- desktop: blog
await shot('d-blog-top', DESKTOP, '/blog');
await shot('d-blog-grid', DESKTOP, '/blog', (p) => scrollToText(p, 'All articles', 40));
await shot('d-blog-post', DESKTOP, '/blog/uk-graduate-visa-18-months-from-january-2027');
await shot('d-blog-post-sources', DESKTOP, '/blog/uk-graduate-visa-18-months-from-january-2027', (p) => scrollToText(p, 'Sources', 300));

// ---- desktop: about and the rest
await shot('d-about-top', DESKTOP, '/about');
await shot('d-about-who', DESKTOP, '/about', (p) => scrollToText(p, 'Studwise is the best education', 120));
await shot('d-about-purpose', DESKTOP, '/about', (p) => scrollToText(p, 'What drives', 170));
await shot('d-about-approach', DESKTOP, '/about', (p) => scrollToText(p, 'A Comprehensive', 120));
await shot('d-about-team', DESKTOP, '/about', (p) => scrollToText(p, 'The people', 140));
await shot('d-about-why', DESKTOP, '/about', (p) => sectionAt(p, 'Studwise International is one of the leading', 0.5));
await shot('d-about-cta', DESKTOP, '/about', (p) => scrollToText(p, 'So, are you planning', 160));
await shot('d-testimonials-top', DESKTOP, '/testimonials');
await shot('d-testimonials-featured', DESKTOP, '/testimonials', (p) => scrollToText(p, 'Now studying', 80));
await shot('d-testimonials-words', DESKTOP, '/testimonials', (p) => scrollToText(p, 'In their own', 60));
await shot('d-service-visa-top', DESKTOP, '/services/visa-assistance');
await shot('d-service-visa-steps', DESKTOP, '/services/visa-assistance', (p) => scrollToText(p, 'How visa', 80));
await shot('d-service-visa-faq', DESKTOP, '/services/visa-assistance', (p) => scrollToText(p, 'A Reliable Visa', 80));
await shot('d-careers-top', DESKTOP, '/careers');
await shot('d-contact-top', DESKTOP, '/contact');
await shot('d-contact-offices', DESKTOP, '/contact', (p) => scrollToText(p, 'Visit us', 80));

// ---- desktop full pages (reduced motion, stitched)
for (const [route, name] of [
  ['/study-destinations', 'd-destinations-full'], ['/study-destinations/uk', 'd-uk-full'], ['/courses', 'd-courses-full'],
  ['/blog', 'd-blog-full'], ['/blog/uk-graduate-visa-18-months-from-january-2027', 'd-blog-post-full'],
  ['/services/visa-assistance', 'd-service-visa-full'], ['/testimonials', 'd-testimonials-full'], ['/contact', 'd-contact-full'],
  ['/careers', 'd-careers-full'],
]) await fullPage(name, DESKTOP, route);

// ---- mobile
await shot('m-home-hero', MOBILE, '/');
await shot('m-home-form', MOBILE, '/', async (p) => {
  await scrollToText(p, 'What’s your name?', 220).catch(() => scrollToText(p, "What's your name?", 220));
});
await shot('m-home-form-filled', MOBILE, '/', async (p) => {
  await scrollToText(p, 'Not sure where to study?', 30);
  await fillAdvisor(p, form(p));
});
await shot('m-menu', MOBILE, '/', async (p) => {
  await p.getByRole('button', { name: 'Open menu' }).first().tap();
  await p.waitForTimeout(1500);
});
await shot('m-dock', MOBILE, '/', (p) => scrollToText(p, 'Where would you like to study?', 60), { dock: true });
await shot('m-home-services', MOBILE, '/', (p) => scrollToText(p, 'What we do', 40));
await shot('m-home-globe', MOBILE, '/', (p) => scrollToText(p, 'Across The Globe', 60));
await shot('m-home-globe-list', MOBILE, '/', (p) => scrollToText(p, 'Where would you like to study?', 60));
await shot('m-home-blog', MOBILE, '/', (p) => scrollToText(p, 'From the blog', 60));
await shot('m-home-footer', MOBILE, '/', async (p) => wheelTo(p, await p.evaluate(() => document.documentElement.scrollHeight - innerHeight)));
await shot('m-destinations', MOBILE, '/study-destinations');
await shot('m-destinations-cards', MOBILE, '/study-destinations', (p) => scrollToText(p, 'All destinations', 20));
await shot('m-uk', MOBILE, '/study-destinations/uk');
await shot('m-uk-visa', MOBILE, '/study-destinations/uk', (p) => scrollToText(p, 'Visa basics', 30));
await shot('m-courses', MOBILE, '/courses');
await shot('m-courses-areas', MOBILE, '/courses', (p) => scrollToText(p, 'Choose your area of interest', 30));
await shot('m-courses-list', MOBILE, '/courses', (p) => scrollToText(p, 'Master of Business Administration', 200));
await shot('m-blog', MOBILE, '/blog');
await shot('m-blog-post', MOBILE, '/blog/uk-graduate-visa-18-months-from-january-2027');
await shot('m-about', MOBILE, '/about');
await shot('m-about-who', MOBILE, '/about', (p) => scrollToText(p, 'Studwise is the best education', 60));
await shot('m-testimonials', MOBILE, '/testimonials');
await shot('m-contact', MOBILE, '/contact');
await shot('m-service-visa', MOBILE, '/services/visa-assistance');
// On phones the guide's advisory card is hidden; the tab bar's centre button opens the form
await shot('m-dubai-dialog', MOBILE, '/study-destinations/dubai', async (p) => {
  await p.getByRole('button', { name: 'Book a free advisory session' }).first().tap()
    .catch(() => p.getByRole('link', { name: 'Book a free advisory session' }).first().tap());
  await p.waitForTimeout(1600);
});
const MOB2 = { ...MOBILE, deviceScaleFactor: 2 };
await fullPage('m-home-full', MOB2, '/');
await fullPage('m-uk-full', MOB2, '/study-destinations/uk');

await browser.close();
fs.rmSync(TMP, { recursive: true, force: true });

