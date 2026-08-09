import type { APIRoute } from 'astro';
import { SITE_NAME, SITE_LONG_NAME, SITE_DESCRIPTION } from '../lib/site';
import { href } from '../lib/paths';

/*
  The web app manifest, generated as a route rather than dropped in public/.

  It has to be generated because every path inside it — the icons, the start
  URL, the scope — needs the deployment base prefix. A hand-written file in
  public/ would hardcode `/eaglets-web/`, and the whole point of `href()` and
  Section 2.5 is that moving to the custom domain is a one-line change in
  astro.config.mjs. A static manifest would silently keep pointing at the old
  project path and break the install prompt on the new domain.

  What this buys, and why it counts as branding rather than plumbing: without a
  manifest, a phone that adds the site to its home screen labels the shortcut
  with whatever it scrapes from <title> — which is the page title, not the
  organization — and shows a cropped screenshot instead of the mark. With it,
  the icon is the Eaglets mascot, the label is "Eaglets", and the app opens on
  the brand ground rather than a white flash.
*/
export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      {
        name: SITE_LONG_NAME,
        // What actually fits under a home screen icon. Anything longer is
        // truncated with an ellipsis by the launcher.
        short_name: SITE_NAME,
        description: SITE_DESCRIPTION,
        start_url: href('/'),
        scope: href('/'),
        display: 'standalone',
        /*
          background_color paints the splash before first render, so it is the
          brand midnight rather than white — a white flash into a dark header
          reads as a loading bug. theme_color matches the <meta name="theme-color">
          in BaseLayout; the two disagreeing is a classic cause of a mismatched
          status bar on Android.
        */
        background_color: '#0B1633',
        theme_color: '#0B1633',
        icons: [
          {
            src: href('/favicon-192.png'),
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: href('/favicon-512.png'),
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          /*
            `maskable` lets Android crop the icon into whatever shape the
            launcher uses without clipping the mascot, because the mark is
            already centred on a full-bleed ground with margin around it. Listed
            separately from `any` on purpose: declaring one icon as both makes
            some launchers letterbox it.
          */
          {
            src: href('/favicon-512.png'),
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      null,
      2
    ),
    {
      headers: {
        'Content-Type': 'application/manifest+json; charset=utf-8',
      },
    }
  );
