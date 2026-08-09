#!/usr/bin/env node
/**
 * Performance budget — Section 17.7.
 *
 * Measures what the blueprint actually specifies, on the real built output:
 *
 *   - homepage total transfer under 1.5 MB on first load
 *   - initial JavaScript under 100 KB compressed
 *   - Cumulative Layout Shift under 0.1
 *   - no unoptimized multi-megabyte hero images
 *   - no console errors, no failed network requests (Section 26.6)
 *
 * LCP and INP are field metrics — they depend on a real device and network, so
 * they are not asserted here. What this catches is the thing a developer
 * controls: page weight and layout stability.
 *
 *   npm run check:perf                # needs `npm run preview` running
 *   BASE_URL=... npm run check:perf
 */

import { chromium } from 'playwright-core';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4322/eaglets-web';
import { existsSync } from 'node:fs';

/*
  Browser resolution, in priority order:
    1. CHROME_PATH, if set and real
    2. the local Google Chrome install (macOS dev machines)
    3. whatever Playwright downloaded (`npx playwright-core install chromium`),
       which is the CI case — passing undefined lets Playwright resolve it.
*/
function resolveBrowser() {
  const explicit = process.env.CHROME_PATH;
  if (explicit && existsSync(explicit)) return explicit;
  const macChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (existsSync(macChrome)) return macChrome;
  return undefined;
}

const BUDGET = {
  totalBytes: 1.5 * 1024 * 1024, // 1.5 MB
  scriptBytes: 100 * 1024, // 100 KB
  cls: 0.1,
  singleImageBytes: 1024 * 1024, // "no unoptimized multi-megabyte hero images"
};

const PAGES = [
  { name: 'Homepage', path: '/' },
  { name: 'Programs', path: '/programs/' },
  { name: 'The Kit', path: '/kit/' },
  { name: 'Kit evolution', path: '/kit/evolution/' },
  { name: 'Host a program', path: '/programs/host/' },
];

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const mb = (n) => `${(n / 1024 / 1024).toFixed(2)} MB`;

const browser = await chromium.launch({ executablePath: resolveBrowser() });
const failures = [];
const rows = [];

for (const target of PAGES) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  const resources = [];
  const consoleErrors = [];
  const failedRequests = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('requestfailed', (req) => {
    failedRequests.push(`${req.url()} — ${req.failure()?.errorText ?? 'unknown'}`);
  });
  page.on('response', async (res) => {
    try {
      const headers = res.headers();
      const declared = Number(headers['content-length'] ?? 0);
      const type = res.request().resourceType();
      let size = declared;
      if (!size) {
        // No content-length (compressed streaming): fall back to the body.
        const body = await res.body().catch(() => null);
        size = body ? body.length : 0;
      }
      resources.push({ url: res.url(), type, size });
    } catch {
      /* response already consumed or navigation raced — not a budget concern */
    }
  });

  await page.goto(`${BASE_URL}${target.path}`, { waitUntil: 'networkidle', timeout: 30000 });

  // Scroll once so lazy images below the fold are counted honestly, then settle.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);

  const cls = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let total = 0;
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) total += entry.value;
          }
        });
        try {
          observer.observe({ type: 'layout-shift', buffered: true });
        } catch {
          resolve(null);
          return;
        }
        setTimeout(() => {
          observer.disconnect();
          resolve(total);
        }, 400);
      })
  );

  const total = resources.reduce((sum, r) => sum + r.size, 0);
  const scripts = resources
    .filter((r) => r.type === 'script')
    .reduce((sum, r) => sum + r.size, 0);
  const images = resources.filter((r) => r.type === 'image');
  const biggestImage = images.sort((a, b) => b.size - a.size)[0];

  rows.push({
    name: target.name,
    total,
    scripts,
    images: images.length,
    imageBytes: images.reduce((s, r) => s + r.size, 0),
    cls,
    consoleErrors: consoleErrors.length,
    failedRequests: failedRequests.length,
  });

  if (total > BUDGET.totalBytes) {
    failures.push(`${target.name}: total transfer ${mb(total)} exceeds ${mb(BUDGET.totalBytes)}`);
  }
  if (scripts > BUDGET.scriptBytes) {
    failures.push(`${target.name}: JavaScript ${kb(scripts)} exceeds ${kb(BUDGET.scriptBytes)}`);
  }
  if (cls !== null && cls > BUDGET.cls) {
    failures.push(`${target.name}: CLS ${cls.toFixed(3)} exceeds ${BUDGET.cls}`);
  }
  if (biggestImage && biggestImage.size > BUDGET.singleImageBytes) {
    failures.push(
      `${target.name}: image ${mb(biggestImage.size)} — ${biggestImage.url.split('/').pop()}`
    );
  }
  for (const err of consoleErrors) failures.push(`${target.name}: console error — ${err}`);
  for (const req of failedRequests) failures.push(`${target.name}: failed request — ${req}`);

  await context.close();
}

await browser.close();

console.log('\n  Performance budget — Section 17.7 (measured at 390px, 2x DPR)');
console.log('  ' + '-'.repeat(76));
console.log(
  '  ' +
    'Page'.padEnd(16) +
    'Total'.padStart(10) +
    'JS'.padStart(9) +
    'Images'.padStart(9) +
    'Img bytes'.padStart(12) +
    'CLS'.padStart(8)
);
for (const r of rows) {
  console.log(
    '  ' +
      r.name.padEnd(16) +
      mb(r.total).padStart(10) +
      kb(r.scripts).padStart(9) +
      String(r.images).padStart(9) +
      kb(r.imageBytes).padStart(12) +
      (r.cls === null ? 'n/a' : r.cls.toFixed(3)).padStart(8)
  );
}

console.log(
  `\n  Budget: total < ${mb(BUDGET.totalBytes)}, JS < ${kb(BUDGET.scriptBytes)}, ` +
    `CLS < ${BUDGET.cls}, no image > ${mb(BUDGET.singleImageBytes)}`
);

if (failures.length === 0) {
  console.log('\n  Within budget on every page measured.\n');
  process.exit(0);
}

console.log('');
for (const f of failures) console.log(`  OVER  ${f}`);
console.log(`\n  ${failures.length} budget failure(s).\n`);
process.exit(1);
