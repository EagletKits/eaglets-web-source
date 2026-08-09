---
title: Software and Controls Officer
summary: "Owns the code and how the robot behaves: firmware, Python libraries, releases, and the examples students actually run."
publishState: published
updated: 2026-08-07
owner: President

roleName: Software and Controls Officer
openStatus: open
order: 50

purpose: >-
  One person owns what the robot does when a student presses Run. That means the
  firmware, the libraries, the example programs, and the repositories they live
  in, and it stops there, deliberately.
responsibilities:
  - Maintain the firmware, the Python libraries, and the example programs
  - Organize the Eaglets GitHub repositories, and keep stable and development releases apart
  - Program motors, sensors, movement, and autonomous behaviour
  - Improve turning accuracy, error handling, and how sensor input is used
  - Write the installation and setup instructions, and keep them true
  - Maintain a test program for every kit revision
  - Document known software defects rather than leaving them folklore
  - Review technical contributions from other members
  - Train students and volunteers to program the robot
  - Keep a set of camp-ready code examples that work on the day
  - Agree the software side of every interface with the Hardware and Electronics Officer
weeklyHours: 3 to 4 hours in a normal week
eventCommitment: Present or on call for camps and outreach events
requiredSkills:
  - Python
  - Comfort debugging on real hardware instead of reasoning about it
  - Writing setup instructions someone else can follow without you in the room
preferredSkills:
  - Microcontroller experience, particularly Raspberry Pi Pico
  - Git, and some sense of how to keep a release stable
  - C++, which some camps use alongside Python
  - Prior hands-on experience with Eaglets kits and camps
trainingProcess: >-
  Thirty-day acting appointment, then confirmation. See the acting period
  requirements below.
applicationUrl: https://docs.google.com/forms/d/e/1FAIpQLSeZD_JlwSDfoswrdkCdyUuCgf5Xp2t3qR45B6_PSXpsYKACCw/viewform
---

This role replaces the old Electrical/Software Officer, which combined too many
distinct fields into one title and left electrical work in an unowned space
between hardware and software.

**What this role does not own:** PCB layout, soldering standards, mechanical
design, and inventory. Those belong to the Hardware and Electronics Officer. If
you want to do those things, apply for that role instead.

## What the job is actually like

The measure of the work is a camp morning. Thirty students, a room, a laptop
each, and code that has to run the first time on a kit that was assembled by a
nine-year-old twenty minutes ago. Everything in the responsibility list above
exists to make that morning boring.

The known-defects list matters more than it sounds. Every recurring failure at a
camp, whether a Pico the computer will not see or motors that do not turn, has a cause
somebody already found once. Writing it down is the difference between a
five-minute fix and a lost session.

## The first thirty days

Appointment is provisional. Within the acting period you are expected to:

1. Audit and organize the code repository
2. Demonstrate a repeatable setup process, start to finish
3. Produce a stable test program
4. Document the current software defects
5. Train at least one other member

Confirmation follows communication, attendance, documentation, and finished
work.
