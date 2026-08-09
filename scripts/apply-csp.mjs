#!/usr/bin/env node
/**
 * Seals the Content-Security-Policy in the built HTML.
 *
 * WHY THIS RUNS AFTER THE BUILD RATHER THAN BEING WRITTEN IN THE LAYOUT
 *
 * The policy needs a sha256 hash of every inline script on the page, and the
 * only inline script here is the mobile-nav enhancement in SiteHeader.astro.
 * That script is TypeScript in source and Astro compiles, minifies, and inlines
 * it — `document.querySelector<HTMLDetailsElement>(...)` becomes
 * `document.querySelector(\`[data-mobile-nav]\`)`. The bytes that ship, which
 * are the bytes the browser hashes, do not exist until the build has run. So
 * the hash cannot be known from the source file.
 *
 * The alternative was pasting today's hash into BaseLayout as a constant. That
 * works exactly until someone edits the nav script or Astro changes its
 * minifier, at which point the hash silently stops matching, the browser blocks
 * the script, and the mobile menu quietly loses Escape-to-close and
 * click-outside-to-close. No build error, no warning — just a slightly broken
 * menu nobody connects to a CSP constant edited months earlier. Deriving the
 * hash from the real output makes that failure impossible.
 *
 * HOW THE PLACEHOLDER WORKS
 *
 * BaseLayout emits the policy with a literal `{{INLINE_SCRIPT_HASHES}}` token
 * inside script-src. This script replaces that token in every built .html file
 * with the hashes it finds in that file. A page with no inline scripts gets
 * `'none'`.
 *
 * If a page is served with the placeholder still in it, the CSP is malformed
 * and scripts break — so a missed replacement must be loud. This exits non-zero
 * if any placeholder survives, and `npm run build` chains it, so the failure
 * happens in CI rather than in a visitor's browser.
 *
 * JSON-LD blocks are deliberately not hashed: `type="application/ld+json"` is
 * data, not executable code, and browsers do not run it or apply script-src to
 * it. Only real executable scripts are collected.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(root, 'dist');
const PLACEHOLDER = '{{INLINE_SCRIPT_HASHES}}';

/** Every .html file under dist/, recursively. */
async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(full)));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

/*
  Executable inline scripts only.

  Skips anything with a `src` (external, covered by 'self') and anything whose
  type is a data block such as application/ld+json or importmap. The `type`
  attribute is read from the opening tag rather than assumed absent, because
  Astro emits `<script type="module">`.
*/
function inlineScripts(html) {
  const found = [];
  const re = /<script([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const attrs = m[1];
    const body = m[2];
    if (/\ssrc\s*=/i.test(attrs)) continue;
    const type = attrs.match(/\stype\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
    if (type && type !== 'module' && type !== 'text/javascript' && type !== 'application/javascript') {
      continue; // ld+json, importmap, speculationrules, templates
    }
    if (body.trim() === '') continue;
    found.push(body);
  }
  return found;
}

const files = await htmlFiles(distDir);
const hashCounts = new Map();
let patched = 0;

for (const file of files) {
  const html = readFileSync(file, 'utf8');
  if (!html.includes(PLACEHOLDER)) continue;

  const hashes = inlineScripts(html).map((body) => {
    const h = createHash('sha256').update(body, 'utf8').digest('base64');
    hashCounts.set(h, (hashCounts.get(h) ?? 0) + 1);
    return `'sha256-${h}'`;
  });

  const value = hashes.length ? [...new Set(hashes)].join(' ') : "'none'";
  writeFileSync(file, html.split(PLACEHOLDER).join(value), 'utf8');
  patched++;
}

/* A placeholder that survived means a malformed policy shipped. Fail loudly. */
const leftovers = files.filter((f) => readFileSync(f, 'utf8').includes(PLACEHOLDER));
if (leftovers.length) {
  console.error(`\n  CSP: ${leftovers.length} file(s) still contain ${PLACEHOLDER}:`);
  for (const f of leftovers.slice(0, 5)) console.error(`    ${relative(root, f)}`);
  process.exit(1);
}

console.log('');
console.log('  Content-Security-Policy sealed');
console.log('  ------------------------------------------------------------');
console.log(`  ${patched} of ${files.length} HTML file(s) patched`);
if (hashCounts.size === 0) {
  console.log("  no inline scripts found — script-src is 'none'");
} else {
  for (const [h, count] of [...hashCounts].sort((a, b) => b[1] - a[1])) {
    console.log(`  sha256-${h}  (${count} page${count === 1 ? '' : 's'})`);
  }
}
console.log('');
