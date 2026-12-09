// Renders each panel to a PNG for a quick look: node scripts/preview-panels.mjs <outdir> [name…]
import path from 'path';
import fs from 'fs';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
const [out = '.preview', ...names] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const server = await serve(0);
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1 });
await p.goto(`http://127.0.0.1:${server.address().port}/index.html?export`, { waitUntil: 'networkidle' });
await p.waitForFunction(() => document.documentElement.dataset.ready === '1');
for (const n of await p.$$eval('.panel', (ps) => ps.map((x) => x.dataset.name))) {
  if (names.length && !names.some((k) => n.includes(k))) continue;
  await p.locator(`.panel[data-name="${n}"]`).screenshot({ path: path.join(out, n + '.png') });
  console.log(n);
}
await b.close(); server.close();
