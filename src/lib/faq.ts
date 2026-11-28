/**
 * The global FAQ — Section 15.2.
 *
 * These are the questions families actually send, drawn from the Gmail review.
 * Kept in one module so the FAQ page and the programs page cannot drift apart,
 * and so a program-specific answer on a detail page is visibly an override of a
 * known default rather than a contradiction.
 *
 * Answers follow the Section 15.2 rules: state the default, and say plainly
 * that a specific program may differ rather than implying a universal policy.
 *
 * REVISED AUGUST 2026. Most of these answers used to say some version of "it
 * depends on the program", because at the time nothing better was established.
 * The organization's own replies to families — and the coverage of the 2025
 * camps — settle several of them outright: students keep the robot, laptops are
 * provided, camps in partner communities are free, and the Allen sessions have
 * charged $50 with waivers available.
 *
 * A hedge is the right answer only when the underlying fact genuinely varies. It
 * is the wrong answer when it just means nobody had checked.
 *
 * TWO OF THESE NEED RE-CHECKING — noted 8 August 2026 after a sweep of the
 * Eaglets Drive and inbox. Neither is contradicted by the record; both are
 * thinner than the confident wording below implies.
 *
 * 1. "We provide a laptop for each student." CONFIRMED on 8 August 2026 — this
 *    one is fine. A Drive spreadsheet titled "Laptops" is a real inventory of
 *    roughly thirty-five machines, tracked individually by asset tag across
 *    three carts, with a separate column listing the ones that do not work.
 *    That comfortably covers a camp cohort; the 2026 winter camp enrolled
 *    twenty-six students. The single refurbished laptop in the Bill of
 *    Materials is an addition for instructors, not the whole supply. No change
 *    needed to the answer below.
 *
 * 2. The free-versus-$50 split may be drawn along the wrong axis. The answers
 *    below split by LOCATION: free in partner communities, $50 at Allen. The
 *    record splits more cleanly by SEASON. A July 2026 sponsor outreach email
 *    written by an officer says the 2025 summer camps were "completely free for
 *    the attendees", and every winter camp in the inbox charged a fee. The
 *    proposed 2026 budget then lists Allen itself as a summer site, which the
 *    location rule cannot account for. If the real rule is "grant-funded summer
 *    camps are free, winter camps at the STEAM Center charge", say that instead
 *    — it is simpler and it survives the next Allen summer camp.
 */

export interface FaqItem {
  q: string;
  a: string;
  /** Groups the FAQ page into sections. */
  topic: 'eligibility' | 'logistics' | 'cost' | 'support' | 'about';
}

export const GLOBAL_FAQ: FaqItem[] = [
  {
    topic: 'eligibility',
    q: 'Who can participate?',
    a:
      'Eaglets programs are built for students in grades 3 through 8. Some ' +
      'programs are open to anyone; others are limited to a particular school ' +
      'or district because of how the host runs registration. Every program ' +
      'page states its own grade range and any eligibility limit.',
  },
  {
    topic: 'eligibility',
    q: 'Does my student need robotics experience?',
    a:
      'No. Programs are designed for students who have never built or ' +
      'programmed anything before, and campers start by assembling the robot ' +
      'from parts. If a specific program does expect prior experience, its page ' +
      'says so.',
  },
  {
    topic: 'logistics',
    q: 'Is the camp one day or multiple days?',
    a:
      'It depends on the program. Each program page lists every session date ' +
      'and says whether registration covers the whole series. In multi-session ' +
      'camps each session builds on the last, so students should attend all of ' +
      'them.',
  },
  {
    topic: 'logistics',
    q: 'Is a robot kit provided, and does my student keep it?',
    a:
      'We provide the kit, and the student keeps it, so the learning can carry ' +
      'on at home after the camp. We publish a manual with more projects and ' +
      'troubleshooting for that reason. Every kit and material is included; ' +
      'families never have to buy anything.',
  },
  {
    topic: 'logistics',
    q: 'Does my student need a laptop?',
    a:
      'No. We provide a laptop for each student during the session, along with ' +
      'all the tools, parts, and printed materials. Students don\'t need to ' +
      'bring anything.',
  },
  {
    topic: 'cost',
    q: 'What does it cost?',
    a:
      'Camps hosted in partner communities are free for the students who ' +
      'attend; that is what the grant funding is for. Our sessions at the Allen ' +
      'ISD STEAM Center have carried a $50 enrolment fee, covering the robot ' +
      'kit and every supply used. Each program page states its exact cost, ' +
      'including when there is no fee.',
  },
  {
    topic: 'cost',
    q: 'What if $50 is difficult?',
    a:
      'Ask us and we will waive it. Fee waivers are available for families who ' +
      'need them, and we don\'t ask for proof of need on a public form. Cost ' +
      'should never be the reason a student misses out.',
  },
  {
    topic: 'support',
    q: 'Can accommodations be requested?',
    a:
      'Yes, and the earlier the better. Write to us before you register and we ' +
      'will plan for it. You never need to share a diagnosis or medical ' +
      'records: tell us what support would help and we will arrange it, working ' +
      'with you and with certified teachers where that helps. The curriculum is ' +
      'hands-on, visual, and instructor-guided, which makes most accommodations ' +
      'straightforward.',
  },
  {
    topic: 'support',
    q: 'Who supervises the program?',
    a:
      'Eaglets instructors are students. Adult supervision is provided by the ' +
      'school or organization hosting the program, under their own safety and ' +
      'emergency procedures. Each program page names the host and the adult ' +
      'lead for that program.',
  },
  {
    topic: 'about',
    q: 'Is this a competition team?',
    a:
      'No. Eaglets is an education program: students come to learn how a robot ' +
      'works by building one, not to compete. It grew out of student robotics ' +
      'and shares members with it, but an Eaglets camp is not a competition ' +
      'team.',
  },
  {
    topic: 'about',
    q: 'Who teaches the sessions?',
    a:
      'High school students. Eaglets members design the kit, write the ' +
      'curriculum, and teach the programs, with adult oversight from the host ' +
      'site. The national executive director of BEST Robotics told a television ' +
      'reporter covering one of our camps that the camps are created by the ' +
      'Allen students, who do all of the curriculum and all of the teaching. ' +
      'Learning from someone only a few years older helps campers picture ' +
      'themselves doing the same work.',
  },
  {
    topic: 'about',
    q: 'What will my student learn?',
    a:
      'Campers start with the basics before any code: what electricity is, why ' +
      'a circuit has to be closed, what a resistor does, and how a breadboard ' +
      'connects parts. Programming comes once the robot is built. By the end, ' +
      'students program it to drive a set distance, draw with a marker, and use ' +
      'its distance sensor to decide when to turn in a maze.',
  },
  {
    topic: 'logistics',
    q: 'What happens after I register?',
    a:
      'You will get a confirmation from the program contact with location ' +
      'details and anything to bring. Submitting a registration form does not ' +
      'by itself guarantee a place, and if a program is at capacity we will tell ' +
      'you and offer the waitlist.',
  },
];

export const FAQ_TOPICS = [
  { key: 'eligibility', label: 'Who it is for' },
  { key: 'logistics', label: 'Dates, kit, and equipment' },
  { key: 'cost', label: 'Cost' },
  { key: 'support', label: 'Support and supervision' },
  { key: 'about', label: 'About Eaglets' },
] as const;

/** The subset shown on the programs landing page. */
export const PROGRAM_FAQ = GLOBAL_FAQ.filter((f) =>
  ['eligibility', 'logistics', 'cost', 'support'].includes(f.topic)
);
