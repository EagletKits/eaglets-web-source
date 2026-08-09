/**
 * Internal link helper.
 *
 * The site ships to a GitHub Pages project URL today (base `/eaglets-web`) and
 * moves to a custom domain (base `/`) once registrar access is confirmed —
 * Section 2.5. Every internal link goes through `href()` so that migration is a
 * one-line change in astro.config.mjs rather than a find-and-replace across
 * every template, which is exactly the kind of fragility the current site has.
 */

const BASE = import.meta.env.BASE_URL; // Astro injects this; always ends in '/'

/*
  A static file, not a route.

  `trailingSlash: 'always'` is right for pages and wrong for files. A browser
  asked for `/favicon-32.png/` requests a directory, and on GitHub Pages that is
  a plain 404 — which is exactly what happened: every favicon link and the
  sitemap link in BaseLayout resolved to a slashed path and silently failed, so
  the site shipped with a blank tab icon while the correct PNGs sat in dist/
  untouched. Found 9 August 2026 by reading the built HTML rather than the
  source.

  Deliberately narrow. It matches a short alphanumeric extension at the end of
  the final segment, so `/favicon-32.png` and `/sitemap-index.xml` are files
  while `/kit/how-it-works` and `/impact/2025.review` stay routes. Extensionless
  files in public/ would need adding here, and there are none today.
*/
function isFile(route: string): boolean {
  const last = route.split('/').pop() ?? '';
  return /\.[a-z0-9]{2,5}$/i.test(last);
}

/**
 * Build an internal URL. Accepts a root-relative path and returns it prefixed
 * with the deployment base, with a trailing slash to match
 * `trailingSlash: 'always'` — except for static files, which must not get one.
 *
 *   href('/programs')        -> '/eaglets-web/programs/'
 *   href('/')                -> '/eaglets-web/'
 *   href('/kit/#how')        -> '/eaglets-web/kit/#how'
 *   href('/favicon-32.png')  -> '/eaglets-web/favicon-32.png'
 */
export function href(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('mailto:')) {
    return path;
  }

  /*
    Idempotent. Some values are resolved once by a caller and then handed to a
    component that resolves again — `primaryAction()` returns a finished href
    that <ProgramCard> uses in a bare <a> and the program detail page passes to
    <Button>. Without this guard that second pass produced
    `/eaglets-web/eaglets-web/programs/...`, which the build audit caught.
  */
  if (BASE !== '/' && (path === BASE || path.startsWith(BASE))) {
    return path;
  }

  // Split off a fragment or query so we only touch the path portion.
  const match = path.match(/^([^?#]*)([?#].*)?$/);
  let route = match?.[1] ?? path;
  const suffix = match?.[2] ?? '';

  route = route.replace(/^\/+/, '');
  if (route !== '' && !isFile(route) && !route.endsWith('/')) route += '/';

  return `${BASE}${route}${suffix}`;
}

/** Absolute URL, for canonical tags, Open Graph, and structured data. */
export function absoluteUrl(path: string, site: URL | undefined): string {
  const rel = href(path);
  if (!site) return rel;
  return new URL(rel, site).toString();
}

/**
 * True when `current` is at or below `target` — used to mark the active nav
 * item. Compared on normalized paths so the base prefix never breaks it.
 */
export function isActive(current: string, target: string): boolean {
  const norm = (p: string) => {
    const withoutBase = p.startsWith(BASE) ? p.slice(BASE.length - 1) : p;
    return withoutBase.replace(/\/+$/, '') || '/';
  };
  const a = norm(current);
  const b = norm(target);
  if (b === '/') return a === '/';
  return a === b || a.startsWith(`${b}/`);
}

/**
 * Attributes for a link that opens in a new tab.
 *
 * The audit in Section 2.4 found 57 new-tab links with no safe relationship
 * attributes. `noopener` closes the window.opener capability; `noreferrer`
 * stops the referrer leaking. Spreading this object is the only sanctioned way
 * to open a new tab in this codebase.
 */
export const externalLinkAttrs = {
  target: '_blank',
  rel: 'noopener noreferrer',
} as const;
