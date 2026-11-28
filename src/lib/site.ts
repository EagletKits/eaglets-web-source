/**
 * Site-wide constants: names, contacts, navigation, and the copy that appears
 * in more than one place. Centralized so an officer changes a fact once.
 */

/** Section 5.5: one consistent name. */
export const SITE_NAME = 'Eaglets';
export const SITE_LONG_NAME = 'Eaglets robotics education program';

/**
 * Section 1 and 2.1. This wording is deliberately cautious: it avoids the words
 * nonprofit, charity, and tax-exempt, which Section 5.4 forbids until approved
 * legal language exists.
 */
export const SITE_DESCRIPTION =
  'Eaglets is a student-led robotics education program that expands access to ' +
  'hands-on STEAM learning for students in grades 3 through 8 through custom ' +
  'robot kits, camps, curriculum, and community partnerships.';

/** Shorter form for meta descriptions and cards. */
export const SITE_TAGLINE =
  'Student-built robot kits, coding, electronics, and hands-on engineering for grades 3-8.';

/**
 * Contacts are role-based, never personal. Section 12.4 notes the packet
 * contacts are already stale because officers are leaving, and Section 7.3
 * forbids personal student phone numbers or email in the footer.
 *
 * TWO OPTIONS, one decision to make:
 *
 * 1. `ROLE_CONTACTS` below — seven aliases on the organization's own domain.
 *    Best long-term: an alias survives officer turnover and can be re-pointed
 *    without changing the site. **Not yet confirmed to exist.**
 *
 * 2. `KNOWN_WORKING_CONTACT` — the shared Eaglets inbox. Confirmed live: it
 *    is the address in the organization's own email signature, it answered
 *    parent inquiries about the 2026 Winter Camp within days, and it is the
 *    reply-to on every camp announcement sent to families in January 2026.
 *    It is a Gmail address, so it cannot be re-pointed, and whoever holds the
 *    password holds the inbox.
 *
 * Currently set to option 2. The aliases in ROLE_CONTACTS have never been
 * shown to exist, and until August 2026 they were also spelled against the
 * wrong domain (see the note on ROLE_CONTACTS below) — seven addresses that
 * would have bounced. A working contact beats a tidy one.
 */
interface ContactSet {
  general: string;
  hostAProgram: string;
  sponsor: string;
  volunteer: string;
  press: string;
  accessibility: string;
  privacy: string;
}

/** The shared Eaglets inbox. Confirmed live and monitored. */
const KNOWN_WORKING_CONTACT = 'eaglets.kits@gmail.com';

/**
 * NONE OF THE EAGLETS DOMAINS CURRENTLY RESOLVE. Checked 8 August 2026:
 *
 *   eagletskits.com   NXDOMAIN
 *   eagletkits.com    NXDOMAIN
 *   eagletskits.org   NXDOMAIN
 *
 * This matters more than it looks. `eagletskits.com` is hyperlinked in the
 * signature block of every email the Eaglets account sends, including the ones
 * going to parents and sponsors. Anyone clicking it gets nothing.
 *
 * The site that is actually live is the GitHub Pages one:
 * https://5417eaglets.github.io/eaglets-web/ (verified, returns 200).
 *
 * HOW IT GOT HERE. Three domains appear across the organization's own records:
 *
 *   eagletkits.com   The original, and a genuine registration rather than a
 *                    typo. The 2023 summer camp flyer was served from
 *                    eagletkits.com/summer-camp-2023.html. Google emailed this
 *                    account in May 2024 to say the registration would expire
 *                    in seven days. Nothing shows it was renewed.
 *   eagletskits.org  In email signatures through 2024, printed as the website
 *                    in the 2022 sponsorship packet, and — decisively — the
 *                    name the team actually planned to buy. The 2025-2026 Bill
 *                    of Materials has a line item "Eaglets GitHub website domain
 *                    name: eagletskits.org", vendor Squarespace, $9.00, with the
 *                    Ordered column blank. The purchase never happened.
 *   eagletskits.com  In email signatures from 2025 onward, and still in use.
 *                    No record anywhere of it being registered.
 *
 * SO THE INTENDED CANONICAL NAME IS `.org`, and the $9 that would have secured
 * it was never spent. The signature meanwhile points at `.com`, a third
 * spelling with no registration record at all.
 *
 * TWO THINGS TO DO. Register eagletskits.org — it is the name in the packet,
 * the older signatures, and the budget — and point it at the GitHub Pages site.
 * Until then, change the email signature to the GitHub Pages URL so families
 * and sponsors reach something. Also check whether eagletkits.com, a lapsed
 * domain that once served a children's programme, has been picked up by anyone
 * else.
 *
 * Until a domain resolves, these aliases cannot exist either. Do not set
 * USE_ROLE_CONTACTS to true until someone sends a test message to each address
 * and gets it back.
 */
// Spelled against `.org` as of 8 August 2026, following the domain evidence
// above. These are inert while USE_ROLE_CONTACTS is false; they are written
// this way so that registering eagletskits.org is the only step between here
// and working role addresses.
const ROLE_CONTACTS: ContactSet = {
  general: 'hello@eagletskits.org',
  hostAProgram: 'programs@eagletskits.org',
  sponsor: 'sponsors@eagletskits.org',
  volunteer: 'volunteer@eagletskits.org',
  press: 'press@eagletskits.org',
  accessibility: 'access@eagletskits.org',
  privacy: 'privacy@eagletskits.org',
};

const FALLBACK_CONTACTS: ContactSet = {
  general: KNOWN_WORKING_CONTACT,
  hostAProgram: KNOWN_WORKING_CONTACT,
  sponsor: KNOWN_WORKING_CONTACT,
  volunteer: KNOWN_WORKING_CONTACT,
  press: KNOWN_WORKING_CONTACT,
  accessibility: KNOWN_WORKING_CONTACT,
  privacy: KNOWN_WORKING_CONTACT,
};

/** Flip to true once every alias in ROLE_CONTACTS has been tested and replies. */
const USE_ROLE_CONTACTS = false;

export const CONTACTS: ContactSet = USE_ROLE_CONTACTS
  ? ROLE_CONTACTS
  : FALLBACK_CONTACTS;

/**
 * Social handles.
 *
 * Section 7.3 marks both [VERIFY BEFORE PUBLISHING], so each renders only when
 * `verified` is true. The footer omits an unverified handle rather than linking
 * somewhere that may not exist.
 *
 * Instagram is corroborated: the previous Eaglets website linked
 * instagram.com/eaglets.kits from its contact page. That is the organization's
 * own published link, so the handle spelling is settled — someone still needs
 * to confirm the account is live and controlled by the Eaglets account rather
 * than a departed officer.
 */
export const SOCIAL = [
  {
    label: 'Instagram',
    handle: '@eaglets.kits',
    url: 'https://www.instagram.com/eaglets.kits/',
    verified: true,
  },
  {
    label: 'YouTube',
    handle: '@eagletskits',
    url: 'https://www.youtube.com/@eagletskits',
    verified: true,
  },
] as const;

/*
  VERIFIED 8 August 2026, from the Eaglets inbox and by loading each URL.

  Instagram — @eaglets.kits (with the dot). Instagram's own security emails to
  this account address the recipient as "eaglets.kits", which is the platform
  stating the username rather than us inferring it. The profile URL returns 200.

  YouTube — @eagletskits (no dot). The URL returns 200 and the channel exists;
  the dotted variant, @eaglets.kits, returns 404, which settles the spelling.
  A subscription notification in July 2025 confirms the account is the
  organization's own.

  NOT LISTED, and each for a reason:

  Facebook. An account named "Eaglets Kits" does exist and is active on this
  inbox: it has notifications, follows Allen ISD, Eagle Robotics, and the Allen
  STEAM Center, and was approved into the "Moms Of Allen Support Local
  Businesses" group in January 2024. What the records do not show is a public
  Page URL. Everything visible looks like a personal-style profile used for
  outreach, which is not something to link families to. If a real Page exists,
  add it with its URL.

  TikTok, X, LinkedIn. No account email of any kind reaches this inbox from any
  of them across the full history. Treat these as non-existent rather than
  merely unlinked.
*/

/**
 * Section 7.1: six items plus one high-priority action. The action is rendered
 * as a button, not a seventh link.
 */
export const PRIMARY_NAV = [
  { label: 'Programs', href: '/programs' },
  { label: 'The Kit', href: '/kit' },
  { label: 'Impact', href: '/impact' },
  { label: 'Get Involved', href: '/get-involved' },
  { label: 'About', href: '/about' },
  { label: 'Resources', href: '/resources' },
] as const;

export const PRIMARY_ACTION = {
  label: 'Bring Eaglets to your school',
  href: '/programs/host',
} as const;

/** Section 7.3. */
export const FOOTER_NAV = [
  {
    heading: 'Programs',
    links: [
      { label: 'All programs', href: '/programs' },
      { label: 'Current and upcoming', href: '/programs/current' },
      { label: 'Host a program', href: '/programs/host' },
      { label: 'Camp Code 2025', href: '/programs/camp-code-2025' },
    ],
  },
  {
    heading: 'Get involved',
    links: [
      { label: 'Volunteer', href: '/get-involved/volunteer' },
      { label: 'Officer roles', href: '/get-involved/officers' },
      { label: 'Sponsor', href: '/get-involved/sponsor' },
    ],
  },
  {
    heading: 'Learn',
    links: [
      { label: 'The kit', href: '/kit' },
      { label: 'Software', href: '/software' },
      { label: 'Tutorials', href: '/resources/tutorials' },
      { label: 'Troubleshooting', href: '/resources/troubleshooting' },
      { label: 'Curriculum', href: '/resources/curriculum' },
    ],
  },
  {
    heading: 'About',
    links: [
      { label: 'Our story', href: '/about/story-values' },
      { label: 'Leadership', href: '/about/leadership-alumni' },
      { label: 'Partners', href: '/about/partners' },
      { label: 'Impact', href: '/impact' },
      { label: 'Contact', href: '/contact' },
      { label: 'FAQ', href: '/faq' },
    ],
  },
] as const;

export const LEGAL_NAV = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Accessibility', href: '/accessibility' },
] as const;

/**
 * Section 7.3 requires an "approved legal or fiscal statement" and marks it
 * [VERIFY BEFORE PUBLISHING]. Section 5.4 forbids calling Eaglets a nonprofit
 * or claiming tax-exempt status without approved wording, and Section 12.4
 * forbids promising tax deductibility.
 *
 * SOURCE: the organization's own Sponsorship Packet 2026-2027, which states
 * that donations to the Booster Club — "a 509(a)2 organization" — should be
 * made payable to Allen Eagle Robotics, EIN 81-5184772, and that gifts made
 * directly to the school club go to Allen High School Eagle Robotics.
 *
 * The wording below is deliberately narrower than the packet's. The packet
 * calls Eaglets itself "a nonprofit organization" and states flatly that
 * "Donations are tax-deductible", but the only tax-exempt entity it actually
 * identifies is the Booster Club. Eaglets does not appear under its own EIN
 * anywhere in the reviewed records. Naming the entity that genuinely holds the
 * exemption is both more useful to a donor writing a check and the only version
 * that is certainly true.
 *
 * THE GAP IS WIDER THAN THE PACKET, though — noted 8 August 2026. Eaglets
 * describes itself as a nonprofit in its own routine correspondence, not just
 * in the 2022 material:
 *
 *   - The 2025 Camp Code Manual, given to families, opens "Eaglets is a
 *     nonprofit organization, started by Allen Eagle Robotics".
 *   - An October 2025 reply to a prospective parent: "Eaglets is a nonprofit
 *     organization dedicated to spreading STEAM principles".
 *   - A July 2026 sponsor outreach email, sent by an officer, uses the same
 *     sentence.
 *
 * So the site is the only place that avoids the word, and it is currently
 * quieter than every document the organization hands to a parent or a sponsor.
 * That is a defensible position while the entity question is open, but it is a
 * position someone should choose on purpose rather than inherit. Either
 * establish the corporate status and say so, or align the outgoing material
 * with the site. A parent reading both should not get two different answers.
 *
 * See HANDOFF.md for the underlying open question: whether Eaglets has since
 * been incorporated separately.
 */
export const LEGAL_STATEMENT: string | null =
  'Eaglets is a student-led program of Allen Eagle Robotics, FRC Team 5417. ' +
  'Charitable gifts are received by Allen Eagle Robotics, a 509(a)(2) ' +
  'organization, EIN 81-5184772.';

/** Section 7.3: where a sponsor mails a check. From the 2026-2027 packet. */
export const MAILING_ADDRESS = {
  organization: 'Allen ISD STEAM Center',
  attention: 'ATTN: Allen Eagle Robotics',
  street: '1680 Ridgeview Drive',
  city: 'Allen',
  state: 'TX',
  postalCode: '75013',
} as const;

/**
 * The parent organization, named consistently everywhere it appears.
 * Section 5.5: one name, used the same way each time.
 */
export const AFFILIATION = 'FRC Team 5417 Eagle Robotics' as const;
export const HOME_VENUE = 'Allen ISD STEAM Center' as const;

/**
 * Build timestamp, shown in the footer as the site update date (Section 7.3).
 *
 * Note this is the *build* time, not the last content edit. It only advances
 * when the site is rebuilt — which is also what expires announcements, so the
 * scheduled rebuild in CI is what keeps both honest.
 */
export const BUILD_DATE = new Date();
