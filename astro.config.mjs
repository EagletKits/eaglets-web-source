// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { REDIRECTS } from './src/lib/redirects.mjs';
import { redirectStubs } from './src/lib/redirect-integration.mjs';

/*
  Deployment target, switchable in one place.

  GitHub Pages project site:
    SITE_URL=https://<owner>.github.io   BASE_PATH=/<repository-name>

  Custom domain:
    SITE_URL=https://example.org         BASE_PATH=/

  CI derives both from the repository automatically (see the deploy workflow),
  so a fork needs no edit here to build correctly. Set the SITE_URL and
  BASE_PATH repository variables to override.

  Nothing else in the codebase hardcodes the origin or the base path; internal
  links go through `href()` in src/lib/paths.ts, which is what makes moving
  between a project URL and a custom domain a two-variable change.
*/
const SITE_URL = process.env.SITE_URL ?? 'http://localhost:4321';
const BASE_PATH = process.env.BASE_PATH ?? '/';

/**
 * Rewrite root-relative links and images inside Markdown content so they
 * respect the deployment base path.
 *
 * Templates go through `href()` in src/lib/paths.ts, but a link written in a
 * content file — `[the news page](/impact/news/)` — is plain Markdown and never
 * touches that helper. Under a project-site base path those links 404. This
 * closes that gap so content authors can write ordinary root-relative paths and
 * be right in both deployment targets.
 *
 * MEASURED 8 AUGUST 2026: THIS PLUGIN NEVER EXECUTES. `markdown.rehypePlugins`
 * is not applied to content-collection Markdown in this Astro version — proven
 * by instrumenting the function and finding it is not called on a clean build
 * with `.astro/` removed.
 *
 * It is kept because the behaviour it was written for is correct and is
 * happening anyway: Astro now rewrites root-relative Markdown links against the
 * base path natively. The one such link in the content
 * (`camp-code-2025.md` → `/impact/news/`) renders as
 * the base-prefixed path in the built HTML, which was verified directly
 * rather than assumed.
 *
 * Two consequences worth knowing before you edit this file:
 *
 *   1. Do not add a rehype plugin here and expect it to run. It will not. This
 *      was discovered while trying to add one to strip HTML comments.
 *   2. If a future Astro version drops the native rewriting, this plugin will
 *      NOT silently take over. Check the built output, not this source.
 */
function rehypeBasePath() {
  const prefix = BASE_PATH.replace(/\/$/, '');
  return (tree) => {
    if (!prefix) return;

    const rewrite = (value) => {
      if (typeof value !== 'string') return value;
      // Root-relative only. Leaves protocol-relative (//), absolute, anchor,
      // mailto, tel, and already-prefixed paths alone.
      if (!value.startsWith('/') || value.startsWith('//')) return value;
      if (value === prefix || value.startsWith(`${prefix}/`)) return value;
      return prefix + value;
    };

    const walk = (node) => {
      if (node.type === 'element') {
        if (node.tagName === 'a' && node.properties?.href) {
          node.properties.href = rewrite(node.properties.href);
        }
        if ((node.tagName === 'img' || node.tagName === 'source') && node.properties?.src) {
          node.properties.src = rewrite(node.properties.src);
        }
      }
      for (const child of node.children ?? []) walk(child);
    };

    walk(tree);
  };
}

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'always',
  output: 'static',
  integrations: [
    mdx(),
    sitemap({
      // Pages that should never appear in search results or the sitemap.
      filter: (page) => !page.includes('/404'),
    }),
    // Section 21.4: HTML stubs so old bookmarked URLs reach the right new page.
    redirectStubs({ base: BASE_PATH, site: SITE_URL, redirects: REDIRECTS }),
  ],
  markdown: {
    rehypePlugins: [rehypeBasePath],
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Never inline font files. Vite turns any asset under 4 KB into a data:
      // URL, and the CSP (font-src 'self') blocks fonts loaded that way.
      // Recursive's small subsets (cyrillic-ext is ~3 KB) hit this.
      assetsInlineLimit: (file) => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined),
    },
  },
  build: {
    // Emit `/programs/index.html` rather than `/programs.html` so the
    // trailing-slash URLs above resolve on a plain static host.
    format: 'directory',
  },
  image: {
    // No remote image sources are trusted by default. Section 6.6 requires all
    // imagery to be release-cleared and stored in-repo.
    domains: [],
    remotePatterns: [],
  },
});
