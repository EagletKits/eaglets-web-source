import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve as resolvePath } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Emits an HTML redirect stub for every entry in src/lib/redirects.ts.
 *
 * Section 21.4 requires old URLs to reach the closest new page rather than the
 * homepage. GitHub Pages has no server-side redirect configuration, so each old
 * path needs a real file.
 *
 * WHY A BUILD HOOK RATHER THAN A ROUTE
 * The site builds with `trailingSlash: 'always'` and `build.format: 'directory'`,
 * so an Astro route named `programs.html` would emit
 * `dist/programs.html/index.html` — a directory, not the file a bookmark points
 * at. Worse, a route named `index.html` collides with the real homepage and
 * fails the build outright. Writing the files directly after the build sidesteps
 * both and guarantees the exact filename.
 *
 * Each stub carries:
 *   - a canonical link, so search engines transfer the old page's history
 *   - noindex, so the stub itself never competes in results
 *   - a meta refresh, which is what actually moves a browser
 *   - a visible, focusable link, for anyone the refresh does not reach
 *   - a Content-Security-Policy and Referrer-Policy matching BaseLayout
 *
 * THESE PAGES DO NOT GO THROUGH BaseLayout.astro. Their entire <head> is the
 * template below, so anything added to the layout for security reasons skips
 * them silently — which is exactly what happened in the first pass of the
 * 9 August 2026 review: 35 pages got a CSP and these 29 did not. They are real
 * public pages, and they are the ones an old bookmark or an outside link
 * actually lands on. When hardening the layout, harden this too.
 *
 * The policy here omits script-src because these stubs contain no script at
 * all; `default-src 'none'` denies scripts outright. Styles are inline, hence
 * 'unsafe-inline' on style-src only.
 *
 * Keep explanation in this comment rather than in the emitted HTML. Comments in
 * the template ship to visitors, and this repository has already had one round
 * of internal notes leaking into public pages.
 */
export function redirectStubs({ base, site, redirects }) {
  const prefix = base.replace(/\/$/, '');

  const resolve = (route) => {
    const clean = route.replace(/^\/+/, '');
    const withSlash = clean === '' ? '' : clean.endsWith('/') ? clean : `${clean}/`;
    return `${prefix}/${withSlash}`;
  };

  const page = (entry) => {
    const target = resolve(entry.to);
    const absolute = site ? new URL(target, site).toString() : target;
    const note =
      entry.note ??
      'The Eaglets website was rebuilt and this page has a new home.';

    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'; object-src 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="icon" href="${escapeHtml(prefix)}/favicon-32.png" sizes="32x32" type="image/png">
<title>This page has moved | Eaglets</title>
<meta name="description" content="This Eaglets page has moved. ${escapeHtml(note)}">
<link rel="canonical" href="${escapeHtml(absolute)}">
<meta name="robots" content="noindex, follow">
<meta http-equiv="refresh" content="1; url=${escapeHtml(target)}">
<meta name="x-eaglets-redirect" content="true">
<style>
:root{color-scheme:light}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:2rem;
background:#fcfbf7;color:#0b1633;line-height:1.6;text-align:center;
font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:34rem}
h1{font-size:1.5rem;margin:0 0 .75rem}
p{margin:0 0 1.5rem;color:#526078}
a{display:inline-block;background:#1b5fbf;color:#fff;padding:.75rem 1.5rem;
border-radius:999px;font-weight:600;text-decoration:none}
a:focus-visible{outline:3px solid #14488f;outline-offset:3px}
</style>
</head>
<body>
<main>
<h1>This page has moved</h1>
<p>${escapeHtml(note)}</p>
<a href="${escapeHtml(target)}">Continue to ${escapeHtml(entry.label)}</a>
</main>
</body>
</html>
`;
  };

  return {
    name: 'eaglets-redirect-stubs',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        let written = 0;

        for (const entry of redirects) {
          /*
            Both of these hold for all 29 current entries — checked 9 August
            2026 — so they are guards against a future edit, not fixes for a
            present bug. They are cheap and the failure modes are quiet.

            OPEN REDIRECT. `to` lands in a meta refresh and in a visible link.
            An absolute URL there turns an eaglets.org path into a one-click
            jump to somewhere else, which is the classic shape used to make a
            phishing link look legitimate in an email. Only local paths allowed.

            PATH TRAVERSAL. `from` becomes a filename under dist/. A value
            containing `..` would write outside the output directory entirely.
          */
          if (/^[a-z][a-z0-9+.-]*:/i.test(entry.to) || entry.to.startsWith('//')) {
            throw new Error(
              `Redirect target "${entry.to}" is an absolute URL. ` +
                `Redirect targets must be local paths — an off-site redirect ` +
                `from an Eaglets URL is an open redirect.`
            );
          }

          const file = join(outDir, entry.from);
          if (!resolvePath(file).startsWith(resolvePath(outDir))) {
            throw new Error(
              `Redirect source "${entry.from}" resolves outside dist/. ` +
                `Redirect sources must be plain relative filenames.`
            );
          }

          /*
            Refuse to clobber a real page.

            This runs after the build, so every generated page already exists on
            disk. An entry like `index.html` would otherwise silently replace the
            homepage with a redirect stub — which is exactly what happened the
            first time this ran, and the build reported success. Failing loudly
            is the only acceptable behaviour here.
          */
          if (existsSync(file)) {
            throw new Error(
              `Redirect stub "${entry.from}" would overwrite a real page at ` +
                `dist/${entry.from}.\n` +
                `  A path that the site already builds does not need a redirect. ` +
                `Remove it from src/lib/redirects.mjs.`
            );
          }

          await mkdir(dirname(file), { recursive: true });
          await writeFile(file, page(entry), 'utf8');
          written++;
        }

        logger.info(`wrote ${written} redirect stub(s) for old URLs`);
      },
    },
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
