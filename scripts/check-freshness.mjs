#!/usr/bin/env node
/**
 * Content freshness check — Section 24.4.
 *
 * The schemas in src/content.config.ts stop *wrong* content from publishing.
 * They cannot stop *correct* content from going stale, because a file that was
 * accurate in June is still valid YAML in December. This is the other half:
 *
 *   - a program whose dates have passed but whose status is still Open
 *   - an application deadline that has gone by while the role reads "open"
 *   - a sponsorship past its end date
 *   - a leader not confirmed for the current school year
 *   - a resource past its review date
 *   - an announcement about to expire
 *
 * Warnings, not failures. A stale date is a prompt for a human, not a reason to
 * take the site down. Run it in CI and read the output.
 *
 *   npm run check:freshness
 *   npm run check:freshness -- --strict    # exit non-zero on any finding
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const contentDir = join(root, 'src/content');
const STRICT = process.argv.includes('--strict');
const NOW = new Date();

/** Days from now until `date`. Negative means it is in the past. */
const daysUntil = (date) => Math.round((date - NOW) / 86_400_000);
const iso = (d) => d.toISOString().slice(0, 10);

/**
 * Minimal YAML frontmatter reader.
 *
 * Deliberately not a full YAML parser — it only needs top-level scalars, simple
 * nested maps, and `- date: ...` list items, which is all the freshness rules
 * touch. Anything it cannot read it skips rather than guessing.
 */
function frontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;

  const data = {};
  const dates = [];
  let currentKey = null;

  for (const rawLine of match[1].split(/\r?\n/)) {
    const line = rawLine.replace(/\s+$/, '');
    if (!line || line.trimStart().startsWith('#')) continue;

    const indent = line.length - line.trimStart().length;
    const trimmed = line.trim();

    // Collect every `date:` under a sessions-style list.
    const listDate = trimmed.match(/^-?\s*\{?\s*date:\s*(\d{4}-\d{2}-\d{2})/);
    if (listDate) {
      dates.push(new Date(listDate[1]));
      continue;
    }

    if (indent === 0) {
      const kv = trimmed.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
      if (kv) {
        currentKey = kv[1];
        let value = kv[2].trim();
        if (value === '' || value === '>-' || value === '|' || value === '>') continue;
        value = value.replace(/^["']|["']$/g, '');
        data[currentKey] = value;
      }
    }
  }

  data.__sessionDates = dates;
  return data;
}

function filesIn(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...filesIn(full));
    else if (/\.(md|mdx)$/.test(entry)) out.push(full);
  }
  return out;
}

function load(collection) {
  return filesIn(join(contentDir, collection)).map((file) => ({
    file: relative(root, file),
    data: frontmatter(readFileSync(file, 'utf8')) ?? {},
  }));
}

const findings = [];
const flag = (severity, file, message) => findings.push({ severity, file, message });

const isPublished = (d) => d.publishState === 'published';
const asDate = (v) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

/* --- Programs: dates passed but still accepting -------------------------- */
for (const { file, data } of load('programs')) {
  if (!isPublished(data)) continue;
  const accepting = ['open', 'coming-soon', 'waitlist'].includes(data.status);
  const sessionDates = data.__sessionDates ?? [];

  if (accepting && sessionDates.length > 0) {
    const last = new Date(Math.max(...sessionDates.map((d) => d.getTime())));
    if (last < NOW) {
      flag(
        'error',
        file,
        `status is "${data.status}" but the last session was ${iso(last)}. ` +
          `Move it to completed, or add the new dates.`
      );
    }
  }

  const deadline = asDate(data.registrationDeadline);
  if (accepting && deadline && deadline < NOW) {
    flag(
      'error',
      file,
      `registration deadline passed ${iso(deadline)} but status is still "${data.status}".`
    );
  }

  if (accepting && sessionDates.length === 0) {
    flag('warn', file, `status is "${data.status}" but no session dates are listed.`);
  }
}

/* --- Roles: application deadline passed ---------------------------------- */
for (const { file, data } of load('roles')) {
  if (!isPublished(data)) continue;
  const deadline = asDate(data.applicationDeadline);
  if (data.openStatus === 'open' && deadline && deadline < NOW) {
    flag(
      'error',
      file,
      `application deadline passed ${iso(deadline)} but the role still reads "open".`
    );
  }
  if (data.openStatus === 'open' && deadline && daysUntil(deadline) <= 7 && deadline >= NOW) {
    flag('info', file, `application deadline is in ${daysUntil(deadline)} day(s).`);
  }
}

/* --- Sponsors: term expired ---------------------------------------------- */
for (const { file, data } of load('sponsors')) {
  const end = asDate(data.endDate);
  if (!end) continue;
  if (data.active === 'true' && end < NOW) {
    flag('error', file, `sponsorship ended ${iso(end)} but is still marked active.`);
  } else if (data.active === 'true' && daysUntil(end) <= 30) {
    flag('warn', file, `sponsorship term ends in ${daysUntil(end)} day(s) — renew or retire it.`);
  }
}

/* --- People: not confirmed for the current school year -------------------- */
// A US school year starting in August: before August, the year began last year.
const schoolYearStart = NOW.getMonth() >= 7 ? NOW.getFullYear() : NOW.getFullYear() - 1;
const currentSchoolYear = `${schoolYearStart}-${schoolYearStart + 1}`;

for (const { file, data } of load('people')) {
  if (!isPublished(data)) continue;
  if (data.group !== 'leadership') continue;

  const updated = asDate(data.updated);
  if (data.schoolYear && data.schoolYear !== currentSchoolYear) {
    flag(
      'warn',
      file,
      `schoolYear is "${data.schoolYear}" but the current year is ` +
        `${currentSchoolYear}. Confirm this person is still in the role.`
    );
  } else if (!data.schoolYear && updated && daysUntil(updated) < -365) {
    flag(
      'warn',
      file,
      `not confirmed since ${iso(updated)}. Section 24.2 asks for a monthly ` +
        `leadership review.`
    );
  }
}

/* --- Resources: past review date ----------------------------------------- */
for (const { file, data } of load('resources')) {
  if (!isPublished(data)) continue;
  const review = asDate(data.nextReview);
  const tested = asDate(data.lastTested);

  if (review && review < NOW) {
    flag('warn', file, `review was due ${iso(review)}. Re-test it on the current kit.`);
  } else if (!review && tested && daysUntil(tested) < -365) {
    flag(
      'warn',
      file,
      `last tested ${iso(tested)} and no nextReview is set. Add one.`
    );
  }
}

/* --- Announcements: expiring or expired ----------------------------------- */
for (const { file, data } of load('announcements')) {
  if (!isPublished(data)) continue;
  const expires = asDate(data.expiresOn);
  if (!expires) continue;

  if (expires < NOW) {
    flag(
      'info',
      file,
      `expired ${iso(expires)} — already hidden from the site. Safe to delete.`
    );
  } else if (daysUntil(expires) <= 7) {
    flag('warn', file, `expires in ${daysUntil(expires)} day(s). Renew or let it lapse.`);
  }
}

/* --- Report --------------------------------------------------------------- */
console.log(`\n  Content freshness — checked ${iso(NOW)}`);
console.log('  ' + '-'.repeat(72));

if (findings.length === 0) {
  console.log('  Nothing stale.\n');
  process.exit(0);
}

const order = { error: 0, warn: 1, info: 2 };
findings.sort((a, b) => order[a.severity] - order[b.severity]);

const label = { error: 'STALE ', warn: 'SOON  ', info: 'NOTE  ' };
for (const f of findings) {
  console.log(`  ${label[f.severity]} ${f.file}\n           ${f.message}`);
}

const errors = findings.filter((f) => f.severity === 'error').length;
console.log(
  `\n  ${findings.length} finding(s)` + (errors ? `, ${errors} needing action now.` : '.') + '\n'
);

process.exit(STRICT && findings.length > 0 ? 1 : 0);
