import type { CollectionEntry } from 'astro:content';
import { visible } from './content';

/**
 * Program status vocabulary and date formatting.
 *
 * Section 9.2 defines eight statuses and, for each, exactly one public action.
 * The point is to end the ambiguity the current site has, where a visitor
 * cannot tell what is active in 2026. Encoding the table here means a card, a
 * badge, and a detail page can never disagree about what a status means.
 */

export type ProgramStatus = CollectionEntry<'programs'>['data']['status'];

interface StatusMeta {
  /** What the visitor sees on the badge. */
  label: string;
  /** Plain-language meaning, used in tooltips and the programs legend. */
  meaning: string;
  /** The one sanctioned call to action. */
  action: string | null;
  /** Which URL field on the program supplies that action's target. */
  actionField: 'registrationUrl' | 'interestListUrl' | 'detail' | null;
  /** Token pair from global.css. Status is never conveyed by color alone. */
  ink: string;
  surface: string;
  /** Does this program still accept people? Drives homepage grouping. */
  accepting: boolean;
  /** Has it already happened? */
  past: boolean;
}

export const STATUS_META: Record<ProgramStatus, StatusMeta> = {
  draft: {
    label: 'Draft',
    meaning: 'Internal only.',
    action: null,
    actionField: null,
    ink: 'var(--color-status-closed-ink)',
    surface: 'var(--color-status-closed-surface)',
    accepting: false,
    past: false,
  },
  'coming-soon': {
    label: 'Coming Soon',
    meaning: 'Confirmed, but registration is not open yet.',
    action: 'Join the interest list',
    actionField: 'interestListUrl',
    ink: 'var(--color-status-soon-ink)',
    surface: 'var(--color-status-soon-surface)',
    accepting: true,
    past: false,
  },
  open: {
    label: 'Open',
    meaning: 'Registration is accepting submissions.',
    action: 'Register',
    actionField: 'registrationUrl',
    ink: 'var(--color-status-open-ink)',
    surface: 'var(--color-status-open-surface)',
    accepting: true,
    past: false,
  },
  waitlist: {
    label: 'Waitlist',
    meaning: 'Capacity has been reached.',
    action: 'Join the waitlist',
    actionField: 'interestListUrl',
    ink: 'var(--color-status-waitlist-ink)',
    surface: 'var(--color-status-waitlist-surface)',
    accepting: true,
    past: false,
  },
  closed: {
    label: 'Closed',
    meaning: 'Registration has ended.',
    action: 'View details',
    actionField: 'detail',
    ink: 'var(--color-status-closed-ink)',
    surface: 'var(--color-status-closed-surface)',
    accepting: false,
    past: false,
  },
  'in-progress': {
    label: 'In Progress',
    meaning: 'This program is underway. No new registration.',
    action: 'View details',
    actionField: 'detail',
    ink: 'var(--color-status-live-ink)',
    surface: 'var(--color-status-live-surface)',
    accepting: false,
    past: false,
  },
  completed: {
    label: 'Completed',
    meaning: 'This program has finished.',
    action: 'View recap',
    actionField: 'detail',
    ink: 'var(--color-status-done-ink)',
    surface: 'var(--color-status-done-surface)',
    accepting: false,
    past: true,
  },
  canceled: {
    label: 'Canceled',
    meaning: 'This program will not take place.',
    action: 'Read the update',
    actionField: 'detail',
    ink: 'var(--color-status-canceled-ink)',
    surface: 'var(--color-status-canceled-surface)',
    accepting: false,
    past: true,
  },
};

/** Programs a visitor can still act on, most imminent first. */
export function acceptingPrograms(entries: CollectionEntry<'programs'>[]) {
  return visible(entries)
    .filter((p) => STATUS_META[p.data.status].accepting && !p.data.caseStudy)
    .sort((a, b) => firstSessionTime(a) - firstSessionTime(b));
}

/** Past programs and case studies, most recent first. */
export function pastPrograms(entries: CollectionEntry<'programs'>[]) {
  return visible(entries)
    .filter((p) => STATUS_META[p.data.status].past || p.data.caseStudy)
    .sort((a, b) => firstSessionTime(b) - firstSessionTime(a));
}

function firstSessionTime(p: CollectionEntry<'programs'>): number {
  const dates = p.data.sessions.map((s) => s.date.getTime()).sort((a, b) => a - b);
  return dates[0] ?? Number.MAX_SAFE_INTEGER;
}

/* --------------------------------------------------------------------------
   Dates
   Section 9.3 requires a full date pattern and an explicit time zone. A
   multi-session camp must never render as though it were a single day.

   CALENDAR DATES ARE FORMATTED IN UTC — this is not a mistake.

   Frontmatter dates are written as plain calendar dates (`2026-09-12`), and
   both YAML and Zod parse those as UTC midnight. Formatting that instant in
   America/Chicago rewinds it six hours into the previous day, so `2021-09-18`
   rendered as "September 17, 2021". A camp date showing a day early is exactly
   the kind of error that puts a family outside a locked school.

   A date with no time attached is a calendar date, not a moment, so it is
   formatted in the zone it was parsed in. Clock times are separate free-text
   fields (`startTime`, `endTime`) and are printed verbatim alongside the
   program's own time-zone label.
   -------------------------------------------------------------------------- */

/** Calendar-date formatting zone. See the note above before changing this. */
const CALENDAR_TZ = 'UTC';

/**
 * Human date range across all sessions.
 *
 * `_timeZone` is accepted but unused: session dates are calendar dates, so they
 * are formatted in UTC (see the note above). The parameter stays so callers do
 * not have to change if a future schema adds real timestamps.
 */
export function sessionRange(
  sessions: { date: Date }[],
  _timeZone: string
): string | null {
  if (sessions.length === 0) return null;

  const times = sessions.map((s) => s.date.getTime()).sort((a, b) => a - b);
  const first = new Date(times[0]!);
  const last = new Date(times[times.length - 1]!);

  const long = (d: Date) =>
    new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: CALENDAR_TZ,
    }).format(d);

  if (times.length === 1 || first.getTime() === last.getTime()) return long(first);

  const sameYear =
    new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: CALENDAR_TZ }).format(first) ===
    new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: CALENDAR_TZ }).format(last);

  if (sameYear) {
    const short = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      timeZone: CALENDAR_TZ,
    }).format(first);
    return `${short} – ${long(last)}`;
  }
  return `${long(first)} – ${long(last)}`;
}

/** A single session line: "Saturday, June 6 · 9:00 AM – 12:00 PM CT". */
export function formatSession(
  session: { date: Date; startTime?: string; endTime?: string; note?: string },
  timeZone: string
): string {
  const day = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: CALENDAR_TZ,
  }).format(session.date);

  const parts = [day];
  if (session.startTime && session.endTime) {
    parts.push(`${session.startTime} – ${session.endTime} ${tzAbbreviation(timeZone, session.date)}`);
  } else if (session.startTime) {
    parts.push(`${session.startTime} ${tzAbbreviation(timeZone, session.date)}`);
  }
  if (session.note) parts.push(session.note);
  return parts.join(' · ');
}

/** "CT", "ET" — resolved for the actual date so DST is handled. */
export function tzAbbreviation(timeZone: string, on: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'short',
  }).formatToParts(on);
  return parts.find((p) => p.type === 'timeZoneName')?.value ?? '';
}

/** "Grades 3-8" / "Grade 5". */
export function gradeRange(grades: { low: number; high: number }): string {
  return grades.low === grades.high
    ? `Grade ${grades.low}`
    : `Grades ${grades.low}–${grades.high}`;
}

/** Plain date, for "Last updated" lines. */
export function formatDate(d: Date, timeZone = CALENDAR_TZ): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone,
  }).format(d);
}

/**
 * Resolve the single action a program card or detail page should offer.
 *
 * Section 9.4: do not use a generic "Learn More" label when a clearer action is
 * available. This returns that clearer action or nothing at all.
 */
export function primaryAction(
  program: CollectionEntry<'programs'>,
  detailHref: string
): { label: string; href: string; external: boolean } | null {
  const meta = STATUS_META[program.data.status];
  if (!meta.action || !meta.actionField) return null;

  if (meta.actionField === 'detail') {
    return { label: meta.action, href: detailHref, external: false };
  }
  const url = program.data[meta.actionField];
  if (!url) return { label: 'View details', href: detailHref, external: false };
  return { label: meta.action, href: url, external: true };
}
