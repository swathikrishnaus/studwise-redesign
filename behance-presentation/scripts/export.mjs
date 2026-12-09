// Exports every presentation section as its own Behance-ready image.
//
//   node scripts/export.mjs
//
// Output (the HTML and CSS are only read, never written):
//   exports/1400px/01-Cover.jpg …   1x  (cover 1400 × 1050, sections 1400 wide)
//   exports/2800px/01-Cover.jpg …   2x  (cover 2800 × 2100, sections 2800 wide)
//   exports/manifest.txt            sizes + verification results
//
// Method: the page is rendered in Chrome at deviceScaleFactor 1 and 2; each
// `.panel` is screenshotted on its own (never the whole page). Before capture the
// script checks that Geist is loaded and every image has decoded. After writing,
// each JPG is re-opened and verified: format, dimensions, sRGB, size, and a pixel
// comparison against the lossless browser render it came from.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { serve } from './serve.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCALES = [{ dpr: 1, dir: '1400px' }, { dpr: 2, dir: '2800px' }];
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_MEAN_DIFF = 1.5; // mean absolute difference per channel (0–255); JPEG noise only

// data-name → Behance filename. Order follows the page.
const title = (name) => name.replace(/^\d+-/, '').split('-').map((w) => (w === 'ui' ? 'UI' : w[0].toUpperCase() + w.slice(1))).join('-');

const server = await serve(0);
const url = `http://127.0.0.1:${server.address().port}/index.html?export`;
const browser = await chromium.launch({ channel: 'chrome' });
const report = [];
const failures = [];

for (const { dpr, dir } of SCALES) {
  const out = path.join(ROOT, 'exports', dir);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });

  const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: dpr });
  const page = await ctx.newPage();
  const broken = [];
  page.on('requestfailed', (r) => broken.push(r.url()));
  page.on('response', (r) => { if (r.status() >= 400) broken.push(`${r.status()} ${r.url()}`); });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 120000 });
  // Crop windows scale fractionally; snap each panel to a whole pixel so an
  // element screenshot never picks up a sliver of the next panel.
  await page.evaluate(() => document.querySelectorAll('.panel').forEach((p) => {
    p.style.height = Math.ceil(p.getBoundingClientRect().height) + 'px';
  }));
  await page.waitForTimeout(500);

  const pre = await page.evaluate(() => ({
    geist: [400, 500, 600, 700].every((w) => document.fonts.check(`${w} 16px Geist`)),
    loadedFaces: [...document.fonts].filter((f) => f.family.replace(/"/g, '') === 'Geist' && f.status === 'loaded').length,
    brokenImages: [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')),
  }));
  if (!pre.geist || pre.loadedFaces === 0) failures.push(`${dir}: Geist not loaded`);
  if (pre.brokenImages.length) failures.push(`${dir}: broken images ${pre.brokenImages.join(', ')}`);
  if (broken.length) failures.push(`${dir}: failed requests ${broken.join(', ')}`);

  const names = await page.$$eval('.panel', (ps) => ps.map((p) => p.dataset.name));
  for (const [i, name] of names.entries()) {
    const file = `${String(i + 1).padStart(2, '0')}-${title(name)}.jpg`;
    const el = page.locator(`.panel[data-name="${name}"]`);
    const box = await el.boundingBox();
    const png = await el.screenshot({ type: 'png', animations: 'disabled', scale: 'device' });

    let q = 95, jpg;
    do {
      jpg = await sharp(png).flatten({ background: '#ffffff' }).toColourspace('srgb').withMetadata({ icc: 'srgb' })
        .jpeg({ quality: q, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer();
      q -= 3;
    } while (jpg.length > MAX_BYTES && q >= 80);
    const filePath = path.join(out, file);
    fs.writeFileSync(filePath, jpg);

    const disk = sharp(fs.readFileSync(filePath));
    const m = await disk.metadata();
    const expectW = 1400 * dpr;
    const expectH = Math.round(box.height) * dpr;
    const problems = [];
    if (m.format !== 'jpeg') problems.push('not a JPEG');
    if (m.width !== expectW) problems.push(`width ${m.width} ≠ ${expectW}`);
    if (m.height !== expectH) problems.push(`height ${m.height} ≠ ${expectH}`);
    if (i === 0 && m.height !== 1050 * dpr) problems.push(`cover height ${m.height} ≠ ${1050 * dpr}`);
    if (m.space !== 'srgb') problems.push(`colour space ${m.space}`);
    if (fs.statSync(filePath).size > MAX_BYTES) problems.push('over 10 MB');
    const a = await sharp(png).flatten({ background: '#ffffff' }).removeAlpha().raw().toBuffer();
    const b = await disk.removeAlpha().raw().toBuffer();
    let sum = 0;
    for (let k = 0; k < a.length; k++) sum += Math.abs(a[k] - b[k]);
    const diff = a.length === b.length ? sum / a.length : Infinity;
    if (!(diff <= MAX_MEAN_DIFF)) problems.push(`differs from browser render (mean Δ ${diff.toFixed(2)})`);
    if (problems.length) failures.push(`${dir}/${file}: ${problems.join('; ')}`);

    const line = `${(dir + '/' + file).padEnd(48)} ${String(m.width).padStart(4)} × ${String(m.height).padEnd(5)} ${(jpg.length / 1048576).toFixed(2)} MB  q${q + 3}  Δ${diff.toFixed(2)}  ${problems.length ? 'FAIL' : 'ok'}`;
    report.push(line);
    console.log(line);
  }
  await ctx.close();
}

const summary = failures.length ? `\nFAILURES\n${failures.join('\n')}\n` : '\nAll images verified: open as sRGB JPEG, correct dimensions, under 10 MB, match the browser render.\n';
fs.writeFileSync(path.join(ROOT, 'exports', 'manifest.txt'), report.join('\n') + '\n' + summary);
console.log(summary);
await browser.close();
server.close();
process.exitCode = failures.length ? 1 : 0;
