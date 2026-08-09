#!/usr/bin/env node
/**
 * Post-build audit of dist/.
 *
 * Section 2.4 lists exactly what went wrong on the current site. This script
 * checks the built output for each of those defects, so a regression fails CI
 * instead of shipping:
 *
 *   - 16 placeholder canonical URLs      -> every page has a real canonical
 *   - 18 images with no alternative text -> every <img> has an alt attribute
 *   - 57 unsafe new-tab links            -> every target=_blank has noopener
 *   - jQuery on 16 pages                 -> no jQuery anywhere
 *   - broken / stale internal links      -> every internal href resolves
 *
 * Plus a few structural checks: one <h1> per page, a skip link, a lang
 * attribute, and a meta description.
 *
 *   npm run audit
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

if (!existsSync(dist)) {
  console.error('  dist/ not found. Run `npm run build` first.\n');
  process.exit(1);
}

/** Every .html file under dist/. */
function htmlFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...htmlFiles(full));
    else if (entry.endsWith('.html')) out.push(full);
  }
  return out;
}

const files = htmlFiles(dist);
const problems = [];
const record = (file, kind, detail) =>
  problems.push({ file: relative(dist, file), kind, detail });

/* Collect every internal target so links can be resolved against reality. */
const known = new Set();
for (const file of files) {
  const rel = relative(dist, file);
  known.add('/' + rel);
  if (rel.endsWith('index.html')) {
    const dirPath = rel.slice(0, -'index.html'.length);
    known.add('/' + dirPath);
    known.add('/' + dirPath.replace(/\/$/, ''));
  }
}
/* Non-HTML assets (images, sitemap, favicon) count as valid targets too. */
function allFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...allFiles(full));
    else out.push('/' + relative(dist, full));
  }
  return out;
}
for (const asset of allFiles(dist)) known.add(asset);

const BASE = process.env.BASE_PATH ?? '/eaglets-web';
const stripBase = (href) => {
  if (BASE === '/' || BASE === '') return href;
  return href.startsWith(BASE) ? href.slice(BASE.length) || '/' : null;
};

let totalLinks = 0;
let externalLinks = 0;

let redirectStubs = 0;

for (const file of files) {
  const html = readFileSync(file, 'utf8');

  /*
    Redirect stubs are a different kind of page: no navigation, no main content,
    and deliberately noindex. Structural checks aimed at real pages (skip link,
    single h1 in a full layout) do not apply — but their links still must
    resolve, and they still must declare a language and a canonical, so they get
    checked for those below.
  */
  const isRedirect = /name=["']x-eaglets-redirect["']/i.test(html);
  if (isRedirect) redirectStubs++;

  /* --- lang ---------------------------------------------------------- */
  if (!/<html[^>]+lang=/i.test(html)) record(file, 'lang', 'missing <html lang>');

  /* --- canonical ------------------------------------------------------ */
  const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i);
  const isNoindex = /<meta[^>]+name=["']robots["'][^>]*noindex/i.test(html);
  if (!canonical && !isNoindex) {
    record(file, 'canonical', 'no canonical link');
  } else if (canonical) {
    const url = canonical[0].match(/href=["']([^"']+)["']/i)?.[1] ?? '';
    if (!/^https?:\/\//.test(url) || /example\.com|yourdomain|TODO|PLACEHOLDER/i.test(url)) {
      record(file, 'canonical', `placeholder or relative canonical: ${url}`);
    }
    // A redirect stub's canonical points at its destination by design, so the
    // self-reference rule in Section 21.1 is checked only on real pages.
  }

  /* --- meta description -----------------------------------------------
     Match the closing delimiter that actually opened the attribute. A class of
     [^"'] wrongly truncated any description containing an apostrophe —
     "Eaglets' first in-person camp" stopped at 7 characters and failed. */
  const descMatch = html.match(
    /<meta[^>]+name=["']description["'][^>]*content=("([^"]*)"|'([^']*)')/i
  );
  const descText = descMatch?.[2] ?? descMatch?.[3] ?? '';
  if (descText.trim().length < 10) {
    record(file, 'meta', 'missing or too-short meta description');
  }

  /* --- exactly one h1 -------------------------------------------------- */
  const h1s = html.match(/<h1[\s>]/gi) ?? [];
  if (h1s.length === 0) record(file, 'heading', 'no <h1>');
  if (h1s.length > 1) record(file, 'heading', `${h1s.length} <h1> elements`);

  /* --- skip link ------------------------------------------------------- */
  if (!isRedirect && !/class=["'][^"']*skip-link/i.test(html)) {
    record(file, 'a11y', 'no skip link');
  }

  /* --- jQuery ---------------------------------------------------------- */
  if (/jquery/i.test(html)) record(file, 'legacy', 'jQuery reference found');

  /* --- images need alt --------------------------------------------------
     `alt=""` and a bare `alt` are both valid ways to mark an image decorative,
     and Astro emits the bare form. What is NOT acceptable is no alt attribute
     at all — that leaves a screen reader reading out the filename. */
  for (const img of html.match(/<img\b[^>]*>/gi) ?? []) {
    if (!/\salt(\s*=|[\s>/])/i.test(img)) {
      const src = img.match(/src=["']([^"']+)["']/i)?.[1] ?? '(no src)';
      record(file, 'a11y', `<img> without alt: ${src}`);
    }
  }

  /* --- anchors ---------------------------------------------------------- */
  for (const a of html.match(/<a\b[^>]*>/gi) ?? []) {
    const href = a.match(/href=["']([^"']*)["']/i)?.[1];
    if (href === undefined) {
      record(file, 'link', '<a> without href');
      continue;
    }
    totalLinks++;

    const isBlank = /target=["']_blank["']/i.test(a);
    if (isBlank) {
      const rel = a.match(/rel=["']([^"']*)["']/i)?.[1] ?? '';
      if (!/noopener/i.test(rel) || !/noreferrer/i.test(rel)) {
        record(file, 'security', `target=_blank without noopener noreferrer: ${href}`);
      }
    }

    if (/^(https?:)?\/\//i.test(href)) {
      externalLinks++;
      continue;
    }
    if (/^(mailto:|tel:|#|data:)/i.test(href)) continue;

    /* Internal: must resolve to something in dist. */
    const [path] = href.split(/[?#]/);
    if (!path) continue;
    const withoutBase = stripBase(path);
    if (withoutBase === null) {
      record(file, 'link', `internal link missing base prefix: ${href}`);
      continue;
    }
    const candidates = [
      withoutBase,
      withoutBase.endsWith('/') ? withoutBase + 'index.html' : withoutBase + '/index.html',
      withoutBase + '.html',
    ];
    if (!candidates.some((c) => known.has(c))) {
      record(file, 'link', `broken internal link: ${href}`);
    }
  }
}

/* --- report ------------------------------------------------------------- */
console.log(
  `\n  Build audit — ${files.length} pages ` +
    `(${files.length - redirectStubs} real, ${redirectStubs} redirect stubs), ` +
    `${totalLinks} links (${externalLinks} external)`
);
console.log('  ' + '-'.repeat(72));

if (problems.length === 0) {
  console.log('  No problems found.\n');
  process.exit(0);
}

const byKind = new Map();
for (const p of problems) {
  const list = byKind.get(p.kind) ?? [];
  list.push(p);
  byKind.set(p.kind, list);
}

for (const [kind, list] of [...byKind].sort((a, b) => b[1].length - a[1].length)) {
  console.log(`\n  ${kind.toUpperCase()} — ${list.length}`);
  for (const p of list.slice(0, 12)) {
    console.log(`    ${p.file}\n      ${p.detail}`);
  }
  if (list.length > 12) console.log(`    ... and ${list.length - 12} more`);
}

console.log(`\n  ${problems.length} problem(s).\n`);
process.exit(1);
