/**
 * Old-URL migration map — Section 21.4.
 *
 * The rule from the blueprint: "Map every useful old URL to the closest new
 * page. Do not redirect every old page to the homepage." Sending a parent who
 * bookmarked the winter camp page to a homepage carousel is functionally the
 * same as a 404, just slower.
 *
 * `from` is the old path WITHOUT a leading slash and without the base prefix —
 * it becomes the `[...oldpath]` route parameter.
 *
 * ## Before launch
 *
 * This list is built from the page inventory in Section 2.4 (seventeen HTML
 * files) and the example map in Section 21.4. It has NOT been checked against a
 * real crawl of the live site, because that site's file list was not part of the
 * material reviewed.
 *
 * Do this before cutover:
 *   1. Crawl https://5417eaglets.github.io/eaglets-web/ and list every reachable
 *      path.
 *   2. Pull the top landing pages from Search Console, if access exists.
 *   3. Add any path not already covered here.
 *   4. Re-run `npm run build && npm run audit`.
 *
 * A path listed here that never existed is harmless — it generates an unvisited
 * page. A path that existed and is missing here is a broken link for a real
 * person.
 */

/**
 * @typedef {object} Redirect
 * @property {string} from   Old path, no leading slash, no base prefix.
 * @property {string} to     New route, root-relative.
 * @property {string} label  Button label — describes the destination, never "click here".
 * @property {string} [note] Optional sentence explaining what happened to this page.
 */

/** @type {Redirect[]} */
export const REDIRECTS = [
  /* --- Top-level pages ----------------------------------------------------
     No `index.html` entry: a static host already serves `/index.html` and `/`
     as the same file, so a stub there is not merely redundant — it OVERWRITES
     the real homepage. The build now refuses to do that (see
     redirect-integration.mjs), but the entry is called out here so nobody adds
     it back thinking it was an oversight.
     ------------------------------------------------------------------------ */
  { from: 'home.html', to: '/', label: 'the Eaglets homepage' },
  {
    from: 'about.html',
    to: '/about',
    label: 'About Eaglets',
  },
  {
    from: 'contact.html',
    to: '/contact',
    label: 'Contact',
  },

  /* --- Programs ----------------------------------------------------------- */
  {
    from: 'programs.html',
    to: '/programs',
    label: 'Programs',
  },
  {
    from: 'camps.html',
    to: '/programs',
    label: 'Programs',
  },
  {
    from: 'events.html',
    to: '/programs',
    label: 'Programs',
  },
  {
    from: 'register.html',
    to: '/programs/current',
    label: 'current and upcoming programs',
    note:
      'Registration is now handled on each individual program page, so that ' +
      'dates, cost, and eligibility are always shown alongside the sign-up link.',
  },

  /*
    Section 21.4 is explicit that the old Winter Camp 2024 page goes to the
    programs page or a clearly labelled archive — not the homepage, and not a
    2026 program that would imply the old camp is running again.
  */
  {
    from: 'winter-camp.html',
    to: '/programs',
    label: 'Programs',
    note:
      'Winter Camp 2024 has finished. Past programs are archived at the bottom ' +
      'of the programs page.',
  },
  {
    from: 'winter-camp-2024.html',
    to: '/programs',
    label: 'Programs',
    note: 'Winter Camp 2024 has finished. Current programs are listed here.',
  },
  {
    from: 'spring-camp.html',
    to: '/programs',
    label: 'Programs',
    note: 'That camp has finished. Current programs are listed here.',
  },
  {
    from: 'spring-camp-2023.html',
    to: '/programs',
    label: 'Programs',
    note: 'Spring Camp 2023 has finished. Current programs are listed here.',
  },
  {
    from: 'summer-camp.html',
    to: '/programs',
    label: 'Programs',
  },
  {
    from: 'camp-code.html',
    to: '/programs/camp-code-2025',
    label: 'the Camp Code 2025 case study',
  },

  /* --- Kit and resources -------------------------------------------------- */
  {
    from: 'kit.html',
    to: '/kit',
    label: 'The Kit',
  },
  {
    from: 'robot.html',
    to: '/kit',
    label: 'The Kit',
  },
  {
    from: 'resources.html',
    to: '/resources',
    label: 'Resources',
  },
  {
    from: 'tutorials.html',
    to: '/resources/tutorials',
    label: 'Tutorials',
  },
  {
    from: 'curriculum.html',
    to: '/resources/curriculum',
    label: 'Curriculum',
  },

  /* --- People and involvement --------------------------------------------- */
  {
    from: 'leadership.html',
    to: '/about/leadership-alumni',
    label: 'Leadership and alumni',
  },
  {
    from: 'team.html',
    to: '/about/leadership-alumni',
    label: 'Leadership and alumni',
  },
  {
    from: 'officers.html',
    to: '/get-involved/officers',
    label: 'open officer roles',
  },
  {
    from: 'join.html',
    to: '/get-involved',
    label: 'Get Involved',
  },
  {
    from: 'volunteer.html',
    to: '/get-involved/volunteer',
    label: 'Volunteering',
  },

  /* --- Sponsorship and impact --------------------------------------------- */
  {
    from: 'sponsors.html',
    to: '/get-involved/sponsor',
    label: 'Sponsorship',
  },
  {
    from: 'sponsorship.html',
    to: '/get-involved/sponsor',
    label: 'Sponsorship',
  },
  {
    from: 'donate.html',
    to: '/get-involved/sponsor',
    label: 'Sponsorship',
  },
  {
    from: 'impact.html',
    to: '/impact',
    label: 'Impact',
  },
  {
    from: 'gallery.html',
    to: '/impact',
    label: 'Impact',
  },
  {
    from: 'news.html',
    to: '/impact/news',
    label: 'News and press',
  },
];
