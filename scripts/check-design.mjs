#!/usr/bin/env node
/**
 * Design budget: keeps the site from drifting back to the template look.
 *
 * The November 2026 design pass removed the two patterns that most made the
 * site read as generated:
 *
 *   1. A small label stacked above every heading ("How it works" over "How a
 *      camp works"). A label earns its place only when it says something the
 *      heading cannot: a date, a format, a count.
 *   2. Boxes around things that are merely related. A bordered card means
 *      "this is a thing" (a program, a person, a download). Related points are
 *      grouped by space and a rule, not a box.
 *
 * This reads the built HTML in dist/ and counts both per page. Each page has a
 * ceiling in design-budget.json. Going over fails; coming in under is reported
 * so the ceiling can be lowered. A budget rather than a ban, so the rule can be
 * adopted without rewriting every page at once and only ever tightens.
 *
 *   npm run build && npm run check:design
 *   npm run check:design -- --update     # rewrite the ceilings to today's counts
 */

import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const budgetFile = join(root, 'scripts/design-budget.json');
const UPDATE = process.argv.includes('--update');

if (!existsSync(dist)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return name.endsWith('.html') ? [p] : [];
  });
}

// Only <main> counts: the header and footer are shared and checked once by eye.
function mainOf(html) {
  const m = html.match(/<main[\s\S]*?<\/main>/);
  return m ? m[0] : '';
}

function count(html) {
  const main = mainOf(html);
  // A label paragraph whose next element is a heading.
  const eyebrows = (
    main.match(/<p[^>]*class="[^"]*label-technical[^"]*"[^>]*>[^<]*<\/p>\s*<h[1-3][\s>]/g) ?? []
  ).length;
  // Any element styled as a bordered, rounded card. Dashed placeholders excluded.
  const boxes = (main.match(/class="[^"]*"/g) ?? []).filter((c) => {
    const classes = c.slice(7, -1).split(/\s+/);
    return (
      classes.includes('rounded-card') &&
      classes.some((k) => k === 'border' || k.startsWith('border-')) &&
      !classes.includes('border-dashed') &&
      !classes.includes('border-2')
    );
  }).length;
  return { eyebrows, boxes };
}

const counts = {};
for (const file of htmlFiles(dist)) {
  const route = '/' + relative(dist, file).replace(/index\.html$/, '').replace(/\\/g, '/');
  counts[route] = count(readFileSync(file, 'utf8'));
}

if (UPDATE || !existsSync(budgetFile)) {
  const sorted = Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(budgetFile, JSON.stringify(sorted, null, 2) + '\n');
  console.log(`Wrote ceilings for ${Object.keys(sorted).length} pages to scripts/design-budget.json`);
  process.exit(0);
}

const budget = JSON.parse(readFileSync(budgetFile, 'utf8'));
// A page with no recorded ceiling gets the strictest one: no stacked labels, at most 3 boxes.
const DEFAULT = { eyebrows: 0, boxes: 3 };
let failures = 0;
let slack = 0;

for (const [route, c] of Object.entries(counts).sort()) {
  const limit = budget[route] ?? DEFAULT;
  for (const key of ['eyebrows', 'boxes']) {
    if (c[key] > limit[key]) {
      failures++;
      console.error(`  FAIL ${route}: ${c[key]} ${key}, ceiling ${limit[key]}`);
    } else if (c[key] < limit[key]) {
      slack++;
      console.log(`  under ${route}: ${c[key]} ${key}, ceiling ${limit[key]} (lower it with --update)`);
    }
  }
}

if (failures > 0) {
  console.error(
    `\n${failures} design budget overrun(s). A label above a heading needs to say something the ` +
      'heading cannot; a box is for a thing, not a group. See the header of scripts/check-design.mjs.'
  );
  process.exit(1);
}
console.log(`Design budget OK across ${Object.keys(counts).length} pages${slack ? ` (${slack} ceilings could be lowered)` : ''}.`);
