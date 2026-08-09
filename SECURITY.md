# Security

## Reporting a problem

Please report security issues privately rather than opening a public issue. Use
GitHub's **Report a vulnerability** button under the Security tab.

If the issue concerns a photograph or a person's details appearing somewhere
they should not, say so plainly in the report and it will be treated as urgent.

## What must never enter this repository

This is a public repository belonging to an organization that works with
children. The following are out of scope permanently, not merely discouraged:

- **Credentials of any kind.** API keys, passwords, tokens, service-account
  JSON. No exceptions for "restricted" or "read-only" keys — a key shipped to a
  browser is a public key regardless of its restrictions.
- **Names, photographs, or personal details of students or campers**, including
  in source comments and commit messages. Source comments are published exactly
  as surely as rendered pages.
- **Registration data, attendance records, or contact lists.**
- **Photographs of identifiable people** without a confirmed media release.

Git history is permanent. Something committed and then deleted is still public.

## How the site is hardened

The site is static, ships no JavaScript bundles, loads nothing from a third
party, and has no forms, logins, cookies, or analytics. That keeps the attack
surface unusually small, and the measures below assume it.

**Content-Security-Policy.** `default-src 'none'`, with a sha256 hash for the
single inline script generated after the build by `scripts/apply-csp.mjs`. The
build fails if any page would deploy with an unsealed policy.

**Referrer-Policy** is `strict-origin-when-cross-origin`.

**Structured data is escaped** through `src/lib/jsonld.ts` rather than
`JSON.stringify` alone, which does not escape `<` and would allow a `</script>`
sequence in content to break out of the block.

**Redirect stubs** reject absolute targets, so a legacy URL cannot be turned
into an off-site redirect, and reject path traversal in source filenames.

**External links** carry `rel="noopener noreferrer"`.

**Content gates** block publication of unapproved names and unresolved claims at
build time. See `src/content.config.ts`.

### Known limitation: no HTTP security headers

The site is hosted on GitHub Pages, which cannot set response headers.
`Content-Security-Policy` and `Referrer-Policy` work as meta tags and are set.
**`X-Frame-Options`, `Strict-Transport-Security`, `X-Content-Type-Options`, and
`Permissions-Policy` cannot be set on this host at all**, and `frame-ancestors`
is ignored in meta form, so clickjacking protection is unavailable.

For the current site — no login, no forms, no cookies, no state-changing actions
— there is nothing for a framed page to capture. **This stops being true the
moment a form is embedded.** If registration ever moves on-site, move the site
to a host that can set headers.

## Dependencies

Run `npm audit` before each release. This is a static site, so the runtime
surface is small, but the build toolchain is still worth patching.
