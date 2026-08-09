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
      'It depends on the program. Every program page lists each session date ' +
      'individually rather than a vague range, and states whether registration ' +
      'covers the full series. For multi-session camps each session builds on ' +
      'the last, so attending all of them matters.',
  },
  {
    topic: 'logistics',
    q: 'Is a robot kit provided, and does my student keep it?',
    a:
      'We provide the kit, and the student keeps it. That is the point of the ' +
      'design. The robot goes home so the learning can continue after the camp ' +
      'ends, and we publish a manual with further projects and troubleshooting ' +
      'for exactly that reason. Every kit and every material is included; ' +
      'families are never asked to buy anything.',
  },
  {
    topic: 'logistics',
    q: 'Does my student need a laptop?',
    a:
      'No. We provide a laptop for each student during the session. Bring ' +
      'nothing. The tools, parts, and printed materials are all supplied.',
  },
  {
    topic: 'cost',
    q: 'What does it cost?',
    a:
      'Camps hosted in partner communities are free for the students who ' +
      'attend, which is what the grant funding is for. Our sessions at the ' +
      'Allen ISD STEAM Center have carried a $50 enrolment fee covering the ' +
      'robot kit and every supply used. The exact cost is stated on each ' +
      'program page, and where there is no fee the page says so plainly rather ' +
      'than leaving the field blank.',
  },
  {
    topic: 'cost',
    q: 'What if $50 is difficult?',
    a:
      'Then ask, and we will waive it. Fee waivers are available for families ' +
      'who need them, and we do not require documentation of need on a public ' +
      'form. Cost is not going to be the reason a student misses out. That is ' +
      'the whole premise of the organization, and it would be strange to apply ' +
      'it everywhere except our own registration.',
  },
  {
    topic: 'support',
    q: 'Can accommodations be requested?',
    a:
      'Yes, and the earlier the better. Write to us before you register and we ' +
      'will plan for it. You never need to share a diagnosis or medical ' +
      'records; tell us what support would help and we will arrange it, ' +
      'working with you and with certified teachers where that is useful. The ' +
      'curriculum is hands-on, visual, and instructor-guided by design, which ' +
      'makes most accommodations straightforward to put in place.',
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
      'works by building one, not to compete. The program grew out of student ' +
      'robotics work and shares people with it, but joining an Eaglets camp is ' +
      'not joining a competition team.',
  },
  {
    topic: 'about',
    q: 'Who actually teaches the sessions?',
    a:
      'High school students. Eaglets members design the kit, write the ' +
      'curriculum, and teach the programs themselves, with adult oversight from ' +
      'the host site. You do not have to take our word for it: the national ' +
      'executive director of BEST Robotics told a television reporter covering ' +
      'one of our camps that the camps are created by the Allen students, who ' +
      'do all of the curriculum and all of the teaching. The arrangement is ' +
      'deliberate. A nine-year-old watching someone a few years older debug a ' +
      'circuit takes a much shorter route to "I could do that".',
  },
  {
    topic: 'about',
    q: 'What does my student actually learn?',
    a:
      'The sequence starts further back than most people expect. Before any ' +
      'code is written, campers work through what electricity is, why a circuit ' +
      'has to close, what a resistor does, and how a breadboard connects things ' +
      'underneath. Programming follows once the robot exists and there is ' +
      'something to control. By the end, students program the robot to drive a ' +
      'set distance, draw with a marker, and use its distance sensor to decide ' +
      'when to turn inside a maze.',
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
