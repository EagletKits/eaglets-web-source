---
title: Example Robotics Camp
summary: >-
  A worked example of a programme entry. Every field below is illustrative — no
  real camp, venue, or registration link.
publishState: published
updated: 2026-08-09
owner: Camp Program Officer

status: completed
format: Five-day summer camp
grades:
  low: 3
  high: 8
eligibility: Open to any student entering grades 3 through 8. No prior experience.

sessions:
  - date: 2025-06-16
    startTime: '9:00 AM'
    endTime: '3:00 PM'
  - date: 2025-06-17
    startTime: '9:00 AM'
    endTime: '3:00 PM'
timeZone: America/Chicago
attendanceExpectation: >-
  Each day builds on the last, so campers are expected at every session.

location:
  name: Example Community Center
  city: Example City
  state: TX

capacity: 24
cost: Free, kit included
provided:
  - A robot kit for each camper
  - All tools and materials
bring:
  - A water bottle
  - A packed lunch
---

This file exists so the repository builds, and so the schema in
`src/content.config.ts` has a worked example to read against. It is not a record
of a real programme.

## What to notice

`publishState: published` is what puts an entry on the site. Set it to `draft`
or `review` and the entry is staged: it stays in the repository, it stays
readable by the team, and it renders nowhere.

The schema enforces the editorial rules rather than trusting anyone to remember
them. A programme with `status: open` and no `registrationUrl` fails the build,
because a page inviting families to sign up with no way to do so is worse than
no page. Unresolved `verify` items block publication the same way.

That is the pattern worth copying: the rule lives where it cannot be forgotten,
and the failure happens at build time rather than in front of a visitor.
