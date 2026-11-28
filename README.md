# Eaglets website — source

The static site build for Eaglets, a student-led robotics education nonprofit that runs free robotics camps for
students in grades 3–8.

Astro, TypeScript, Tailwind. No client framework, no analytics, no tracking.
A production build ships **zero JavaScript bundles** and one small inline
progressive enhancement.

## Why this is public

Most of what a small nonprofit needs from a website is not the design. It is the
boring machinery that stops a volunteer-run site from going stale, publishing
something it should not, or quietly breaking. That machinery is the interesting
part of this repository, and it is reusable.

The site itself is run by high schoolers who hand the whole thing over every
year. Everything here is built around that constraint.

## What is worth stealing

**Editorial gates that fail the build.** Content lives in `src/content/` as
Markdown behind Zod schemas in [`src/content.config.ts`](src/content.config.ts).
The schemas refuse to build if you publish a person who has not approved their
name, a programme marked open with no registration link, or any entry with an
unresolved `verify` item. Not a warning — the build stops.

The reasoning: a volunteer organization cannot rely on everyone remembering the
policy. Encode the policy where it cannot be forgotten. Publishing an
unconfirmed name is not a mistake to catch in review; it should be impossible to
deploy.

**A permission model for photographs of children.**
[`src/lib/media.ts`](src/lib/media.ts) attaches a `permission` value to every
image. Only `cleared` renders; anything else falls back to a placeholder
describing the photograph that belongs there. Being in the shared drive is not
consent, and this makes that distinction structural rather than cultural.

**A content-security policy that survives a static host.**
[`scripts/apply-csp.mjs`](scripts/apply-csp.mjs) hashes the inline scripts that
actually shipped and seals them into the policy after the build, then fails the
build if any page would deploy unsealed. Written because a hardcoded hash goes
stale silently the next time someone edits a script, disabling it with no error.

**Verification scripts that check the built output, not the source.** In
`scripts/`: WCAG 2.2 AA contrast, link/alt/canonical audit, seven-viewport
layout overflow, page-weight and CLS budget, and content freshness. All run in
CI on every push.

**A design budget against the template look.**
[`scripts/check-design.mjs`](scripts/check-design.mjs) counts two things on
every built page: small labels stacked above headings, and bordered boxes. Each
page has a ceiling in `scripts/design-budget.json`; going over fails the build.
The rule behind it: a label has to say something its heading cannot, and a box
is for a thing (a program, a person, a download), not for a group of related
points. Without a check, those two patterns creep back one section at a time.

The general lesson, learned the expensive way: *check what ships.* An earlier
version of this site shipped 1.2 GB of unreferenced imagery because a glob
imported more than the pages used, and it was invisible from the source.

**Redirect stubs for a host with no redirect support.**
[`src/lib/redirect-integration.mjs`](src/lib/redirect-integration.mjs) writes a
real file per legacy URL, refuses to overwrite a real page, and rejects absolute
targets so a redirect cannot become an open redirect.

## What is deliberately not here

**No real content.** `src/content/` holds a small illustrative set. Programme
records, officer biographies, alumni accounts, and camp photography live in a
separate private repository.

That is not tidiness. Much of it concerns minors, and the applicable media
releases are agreements with individual families — not something a software
licence can transfer. Several biographies belong to people who have not yet
approved publication, and a public git history is permanent in a way a website
is not. Removing a name from a page is an edit; removing it from a public
history is not.

**No brand assets.** The mascot, logo, and wordmark are not licensed. See [LICENSE](LICENSE). The favicons in `public/` are plain blue placeholder squares, there only so the icon links resolve; replace them with your own.

## Running it

```bash
npm install
npm run dev          # http://localhost:4321
npm run verify       # contrast, types, build, audit, freshness
npm run build        # static output to dist/, CSP sealed
```

Browser checks need Chromium:

```bash
npx playwright-core install chromium
npm run check:layout
npm run check:perf
```

Deployment target is set in [`astro.config.mjs`](astro.config.mjs) via
`SITE_URL` and `BASE_PATH`, so moving between a project URL and a custom domain
is a two-variable change. Internal links go through `href()` in
[`src/lib/paths.ts`](src/lib/paths.ts) rather than being written by hand.

CI runs every check on each push. Publishing to GitHub Pages is off in this
repository; in a fork, enable Pages and set the Actions variable
`DEPLOY_PAGES` to `true`.

## Reusing this for your own organization

It is set up for that. Replace `src/content/` with your own entries, swap the
brand assets and the tokens at the top of
[`src/styles/global.css`](src/styles/global.css), and update
[`src/lib/site.ts`](src/lib/site.ts) with your name and contact addresses.

Keep the gates. They are the part that matters, and they will feel obstructive
about twice a year — which is roughly how often they are earning their keep.

## Contributing

Issues and pull requests are welcome, particularly from other student
organizations solving the same problems.

Two ground rules:

- **Do not add real names, photographs, or personal details of students** to
  this repository, including in comments and commit messages. That is what the
  private content repository is for.
- **Run `npm run verify` before opening a pull request.** CI runs it anyway.

Security issues: see [SECURITY.md](SECURITY.md).

## Licence

[MIT](LICENSE) for the code. The name, logo, and mascot are excluded.
