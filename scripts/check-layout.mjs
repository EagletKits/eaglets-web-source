#!/usr/bin/env node
/**
 * Browser-driven layout and interaction checks.
 *
 * Two things a static analyser cannot see, both required by the blueprint:
 *
 *   1. HORIZONTAL OVERFLOW (Section 26.3). One element wider than the viewport
 *      makes the whole page scroll sideways and clips every line of text. It is
 *      invisible on a desktop browser and immediately obvious on a phone.
 *      Checked at all seven widths Section 26.3 lists.
 *
 *   2. TOUCH TARGET SIZE (Section 18.1). Interactive controls should be at least
 *      44x44 CSS pixels "where practical". Measured on the real rendered box,
 *      including padding, at phone width.
 *
 *   npm run check:layout                    # needs `npm run preview` running
 *   BASE_URL=http://localhost:4322/eaglets-web npm run check:layout
 *   npm run check:layout -- --strict        # fail on touch-target warnings too
 */

import { chromium } from 'playwright-core';
import { readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4322/eaglets-web';
const STRICT = process.argv.includes('--strict');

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

/** Section 26.3, exactly. */
const VIEWPORTS = [
  { name: '320', width: 320, height: 800 },
  { name: '360', width: 360, height: 800 },
  { name: '390', width: 390, height: 844 },
  { name: '768', width: 768, height: 1024 },
  { name: '1024', width: 1024, height: 768 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1920', width: 1920, height: 1080 },
];

/** Width used for the touch-target pass. */
const TOUCH_VIEWPORT = { width: 390, height: 844 };
const MIN_TARGET = 44;

function routes() {
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (entry === 'index.html') {
        out.push('/' + relative(dist, full).replace(/index\.html$/, ''));
      }
    }
  };
  walk(dist);
  return out.sort();
}

if (!existsSync(dist)) {
  console.error('  dist/ not found. Run `npm run build` first.\n');
  process.exit(1);
}

const allRoutes = routes();
const browser = await chromium.launch({ executablePath: resolveBrowser() });

/* ---------------------------------------------------------------- overflow */

const overflowProblems = [];

for (const viewport of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  for (const route of allRoutes) {
    await page.goto(`${BASE_URL}${route}`, { waitUntil: 'load', timeout: 20000 });

    const result = await page.evaluate((vw) => {
      const doc = document.documentElement;
      const overflows = [];

      /*
        Content inside a CLOSED <details> is not visible, but Chrome still
        returns a non-zero box for it, so a naive scan reports the collapsed
        mobile menu as overflowing on every page. Skip those subtrees — the
        page-level scrollWidth assertion below is the real signal anyway.
      */
      const inClosedDetails = (el) => el.closest('details:not([open])') !== null;

      for (const el of document.querySelectorAll('body *')) {
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        if (inClosedDetails(el)) continue;
        // Elements that scroll internally may exceed the viewport on purpose —
        // that is the sanctioned treatment for a wide table or code block.
        if (style.overflowX === 'auto' || style.overflowX === 'scroll') continue;

        const rect = el.getBoundingClientRect();
        if (rect.width === 0) continue;
        if (rect.right > vw + 1 || rect.left < -1) {
          // Report only the outermost offender in a chain.
          const parent = el.parentElement;
          if (parent) {
            const p = parent.getBoundingClientRect();
            if (p.right > vw + 1 || p.left < -1) continue;
          }
          overflows.push({
            tag: el.tagName.toLowerCase(),
            cls: (el.getAttribute('class') ?? '').slice(0, 80),
            text: (el.textContent ?? '').trim().slice(0, 50),
            left: Math.round(rect.left),
            right: Math.round(rect.right),
          });
        }
      }

      return {
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        overflows: overflows.slice(0, 5),
      };
    }, viewport.width);

    if (result.scrollWidth > result.clientWidth + 1) {
      overflowProblems.push({ viewport: viewport.name, route, ...result });
    }
  }

  await context.close();
}

/* ----------------------------------------------------------- touch targets */

const targetProblems = [];
{
  const context = await browser.newContext({
    viewport: TOUCH_VIEWPORT,
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  for (const route of allRoutes) {
    await page.goto(`${BASE_URL}${route}`, { waitUntil: 'load', timeout: 20000 });

    const small = await page.evaluate((min) => {
      const found = [];
      const selector = 'a[href], button, summary, input, select, textarea, [role="button"]';

      for (const el of document.querySelectorAll(selector)) {
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;

        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;

        /*
          WCAG 2.2 target-size exceptions that genuinely apply here:
          - a link inside a sentence of running text is exempt ("inline")
          - the skip link is off-screen until focused
        */
        const parent = el.parentElement;
        const inlineInProse =
          el.tagName === 'A' &&
          parent &&
          ['P', 'LI', 'DD', 'BLOCKQUOTE', 'FIGCAPTION', 'SPAN'].includes(parent.tagName);
        if (inlineInProse) continue;
        if (el.classList.contains('skip-link')) continue;

        if (rect.width < min || rect.height < min) {
          found.push({
            tag: el.tagName.toLowerCase(),
            text: (el.textContent ?? '').trim().slice(0, 40),
            w: Math.round(rect.width),
            h: Math.round(rect.height),
            cls: (el.getAttribute('class') ?? '').slice(0, 60),
          });
        }
      }
      return found;
    }, MIN_TARGET);

    if (small.length > 0) targetProblems.push({ route, targets: small });
  }

  await context.close();
}

await browser.close();

/* ----------------------------------------------------------------- report */

console.log(
  `\n  Layout & interaction — ${allRoutes.length} pages × ${VIEWPORTS.length} viewports`
);
console.log('  ' + '-'.repeat(72));

console.log(
  `\n  Horizontal overflow (${VIEWPORTS.map((v) => v.name).join(', ')} px)`
);
if (overflowProblems.length === 0) {
  console.log('    None.');
} else {
  for (const p of overflowProblems) {
    console.log(
      `    ${p.viewport}px  ${p.route} — scrolls ${p.scrollWidth}px in ${p.clientWidth}px`
    );
    for (const o of p.overflows) {
      console.log(`        <${o.tag} class="${o.cls}">  x ${o.left}→${o.right}  "${o.text}"`);
    }
  }
}

const uniqueTargets = new Map();
for (const p of targetProblems) {
  for (const t of p.targets) {
    const key = `${t.tag}|${t.cls}|${t.w}x${t.h}`;
    if (!uniqueTargets.has(key)) uniqueTargets.set(key, { ...t, routes: [] });
    uniqueTargets.get(key).routes.push(p.route);
  }
}

console.log(`\n  Touch targets under ${MIN_TARGET}×${MIN_TARGET} at 390px`);
if (uniqueTargets.size === 0) {
  console.log('    None.');
} else {
  for (const t of uniqueTargets.values()) {
    console.log(
      `    ${t.w}×${t.h}  <${t.tag}> "${t.text}"` +
        `\n        ${t.routes.length} page(s), e.g. ${t.routes[0]}` +
        `\n        class="${t.cls}"`
    );
  }
}

console.log('');

if (overflowProblems.length > 0) {
  console.error(`  ${overflowProblems.length} overflow failure(s).\n`);
  process.exit(1);
}
if (STRICT && uniqueTargets.size > 0) {
  console.error(`  ${uniqueTargets.size} undersized target(s) (--strict).\n`);
  process.exit(1);
}
console.log('  Overflow: clean.\n');
