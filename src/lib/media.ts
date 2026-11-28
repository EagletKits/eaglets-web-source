import type { ImageMetadata } from 'astro';

/**
 * Media registry — permission-gated image assets.
 *
 * This is the example version shipped in the public repository. The real
 * registry, with the organization's images and its media-release audit record,
 * lives in the private content repository.
 *
 * THE IDEA WORTH COPYING
 * Photographs of children cannot be published on the strength of "it was in our
 * shared drive". Someone has to have confirmed that a parent or guardian
 * release covers public website use. That confirmation is a fact about a file,
 * so it is recorded next to the file rather than held in someone's memory.
 *
 * Every asset carries a `permission` value, and <Figure> renders the real
 * photograph only for `cleared`. Everything else falls back to a placeholder
 * describing what belongs there, so a page is never silently missing an image
 * and nobody is tempted to "just publish it for now". Clearing an asset is a
 * one-word edit; there is no bulk override, deliberately.
 */

type Permission =
  /** An adult program owner has confirmed public website use. Renders. */
  | 'cleared'
  /**
   * Contains identifiable students. A parent or guardian media release must be
   * confirmed before this can render. This is the blocking case.
   */
  | 'release-required'
  /**
   * No identifiable people, but provenance or brand treatment is unconfirmed.
   * Not a child-privacy question.
   */
  | 'ownership-check';

export interface MediaAsset {
  file: string;
  alt: string;
  permission: Permission;
  sourceEvent: string;
  driveFileId: string;
  /** Shown in the placeholder when the asset cannot render. */
  brief: string;
  notes?: string;
}

/*
  Eagerly import the curated media so Astro can optimize and hash it. Keys are
  the paths relative to this module.

  THE GLOB IS DELIBERATELY SCOPED TO THE NUMBERED FOLDERS. Do not widen it back
  to `media/**`.

  It matched every jpg under `assets/media` until 9 August 2026, and that
  published far more than the site uses. Note for anyone editing this comment:
  do not write that old pattern out literally here, because the star-slash
  sequence in it closes this block comment and breaks the build.

  `import.meta.glob` with `eager: true` is an import,
  and Astro emits every imported asset into dist/ whether or not a page renders
  it — so the 673 untouched camera files sitting in
  `assets/media/Eaglets Winter Camp 2026/` were being copied into the build and
  served at guessable hashed URLs, referenced by no page at all. Measured before
  the fix: dist/ was 1.2 GB, of which essentially all was orphaned imagery.

  That is the same exposure the .gitignore rule was written to prevent, arriving
  by a different route. Keeping the originals out of git accomplishes nothing if
  the build publishes them anyway, and unlike the repository these files carry
  their original EXIF — camera make, model, and capture timestamps.

  The numbered folders are the reviewed set. Anything landing outside them is an
  archive, not site content: keep it in Drive, and export individual frames into
  a numbered folder as they clear review.
*/
const files = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/media/0[0-9]-*/*.jpg',
  { eager: true }
);

function load(file: string): ImageMetadata | null {
  const entry = files[`../assets/media/${file}`];
  return entry?.default ?? null;
}

export const MEDIA = {
  kitV1: {
    file: '03-kit-and-engineering/kit-version-1.jpg',
    alt: 'Front view of the first Eaglets robot kit, with large wheels and a distance sensor.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Kit V1, front view.',
  },
  kitV2: {
    file: '03-kit-and-engineering/kit-version-2.jpg',
    alt: 'Top view of the second Eaglets robot kit, showing motors, controller, wiring, and sensor.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Kit V2, top view.',
  },
  kitV32: {
    file: '03-kit-and-engineering/kit-version-3-2.jpg',
    alt: 'Three-quarter view of Eaglets robot kit version 3.2, showing its chassis, wheels, and wiring.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Kit V3.2, three-quarter view.',
  },
  kitV36: {
    file: '03-kit-and-engineering/kit-version-3-6.jpg',
    alt: 'An Eaglets robot kit with its engraved wooden lid placed beside the open chassis, showing the wheels, motors, controller, battery, and wiring.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Kit V3.6 with the engraved lid.',
  },
  kitAssemblyCloseUp: {
    file: '03-kit-and-engineering/kit-assembly-close-up.jpg',
    alt: 'Close-up of hands assembling an Eaglets robot, with motors, wiring, and a microcontroller visible.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Hands wiring the kit. The engineering-process image.',
  },
  kitAssemblyWorktable: {
    file: '03-kit-and-engineering/kit-assembly-worktable.jpg',
    alt: 'A worktable covered with Eaglets robot parts, assembled kits, motors, and wiring.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Kit production in progress across a full worktable.',
  },
  kitAssemblyGluing: {
    file: '03-kit-and-engineering/kit-assembly-gluing-close-up.jpg',
    alt: 'Hands using a glue tool while assembling wiring and components on an Eaglets robot chassis.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Assembly detail: a glue tool in use on the chassis.',
  },
  kitAssembledOpen: {
    file: '03-kit-and-engineering/kit-assembled-open.jpg',
    alt: 'A fully assembled Eaglets robot seen from above at an angle, with its lid off: two yellow ',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'The assembled robot with the lid off, with every component and wire visible.',
  },
  kitAssembledLid: {
    file: '03-kit-and-engineering/kit-assembled-lid-engraved.jpg',
    alt: 'The same Eaglets robot with its wooden lid fitted, showing the Eaglets mascot, a chick ',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'The robot closed up, with the mascot engraved into the lid.',
  },
  kitPcbLayout: {
    file: '03-kit-and-engineering/kit-pcb-layout-v3.jpg',
    alt: 'The Eaglets V3.0 printed circuit board layout, showing copper traces routed between labelled ',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'The circuit board students designed, as a board layout.',
  },
  /* Screenshots of the Eaglets Code app: interface only, no people. */
  softwareBlocksSimulator: {
    file: '06-software/eaglets-code-app-blocks-simulator.jpg',
    alt:
      'Eaglets Code in Blocks mode. An "Obstacle Detection" program built from coloured blocks ' +
      'drives forward with green lights until something is closer than 15 cm, then stops and ' +
      'turns the lights red. On the right, the Simulator shows a practice robot driving across ' +
      'a grid toward a box, with its eight LEDs lit green.',
    permission: 'cleared',
    sourceEvent: 'Screenshot of Eaglets Code 1.1.0',
    driveFileId: 'none (screenshot of the app)',
    brief: 'Eaglets Code in Blocks mode, with the Simulator running.',
  },
  softwareCodeShell: {
    file: '06-software/eaglets-code-app-code-shell.jpg',
    alt:
      'Eaglets Code in Code mode, showing the same program as MicroPython. Below the editor, ' +
      'the Shell has answered 2 + 2 with 4 and printed "Hello from the robot!". The robot ' +
      'panel on the right says Connected, with Files and Disconnect buttons.',
    permission: 'cleared',
    sourceEvent: 'Screenshot of Eaglets Code 1.1.0',
    driveFileId: 'none (screenshot of the app)',
    brief: 'Eaglets Code in Code mode, with the Shell.',
  },
  heroMentorAndStudent: {
    file: '01-homepage-release-check-required/hero-mentor-and-student-building-robot.jpg',
    alt: 'An Eaglets student instructor helps a younger student connect components on a robot kit.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Example asset.',
  },
  heroStudentsWorking: {
    file: '01-homepage-release-check-required/hero-students-working-on-robot.jpg',
    alt: 'Students work together around a wired robot kit during a hands-on robotics activity.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Close crop on hands, wiring, and the robot rather than faces.',
  },
  heroStudentMentorGuidance: {
    file: '01-homepage-release-check-required/hero-student-mentor-guidance.jpg',
    alt: 'An Eaglets instructor guides a student while she works on a wheeled robot.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'A mentoring interaction between an instructor and a student.',
  },
  programClassroomWide: {
    file: '02-programs-release-check-required/program-camp-classroom-wide.jpg',
    alt: 'Students and Eaglets instructors work at computer stations during a robotics camp.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'A wide room shot establishing the program setting.',
  },
  programStudentsCoding: {
    file: '02-programs-release-check-required/program-students-coding-together.jpg',
    alt: 'Students sit with laptops and robot kits while working through a programming activity.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'A laptop showing student code, with the robot in the same frame.',
  },
  programStudentsBuilding: {
    file: '02-programs-release-check-required/program-students-building-at-table.jpg',
    alt: 'Three students collaborate over a robotics activity box at a classroom table.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Hands assembling the chassis, close enough to see the parts.',
  },
  programStudentsWiring: {
    file: '02-programs-release-check-required/program-students-wiring-in-library.jpg',
    alt: 'Students work together on wiring and electronics at a library table.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'A community-hosted program: students wiring at a library table.',
  },
  impactCompletedRobots: {
    file: '04-impact-release-check-required/impact-students-with-completed-robots.jpg',
    alt: 'Students smile and hold the working robots they built during a robotics camp.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Students holding the robots they finished. The outcome image.',
  },
  impactRobotChallenge: {
    file: '04-impact-release-check-required/impact-robot-challenge-on-floor.jpg',
    alt: 'Two students test their wheeled robots on the classroom floor.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'A robot mid-challenge on the floor, students watching it run.',
  },
  impactCampGroupChillicothe: {
    file: '04-impact-release-check-required/impact-camp-group-chillicothe.jpg',
    alt: 'Camp Code participants and instructors hold certificates outside a school building.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'The Camp Code 2025 closing group photograph.',
  },
  volunteerTeamPlanning: {
    file: '05-get-involved-release-check-required/volunteer-team-planning-activity.jpg',
    alt: 'Three students plan a robotics activity together at a table with Eaglets kit boxes.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Volunteers planning an activity together. The recruitment image.',
  },
  volunteerPlanningMaze: {
    file: '05-get-involved-release-check-required/volunteer-students-planning-maze.jpg',
    alt: 'Students plan a maze challenge on paper beside a wooden maze and robot kit materials.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Activity design work: planning a maze challenge on paper.',
  },
  volunteerClassroomInstruction: {
    file: '05-get-involved-release-check-required/volunteer-classroom-instruction-wide.jpg',
    alt: 'Eaglets instructors lead a classroom robotics activity while students work at tables.',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'Student instructors leading a room, full width.',
  },
  winterCampWireTheRobot: {
    file: '02-programs-release-check-required/winter-camp-2026-wire-the-robot-wide.jpg',
    alt: 'A full room of students at the 2026 Winter Camp working at tables with robot kits and ',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'The whole room mid-session, with the lesson slide up.',
  },
  winterCampInstructorHelping: {
    file: '02-programs-release-check-required/winter-camp-2026-instructor-helping.jpg',
    alt: 'An Eaglets instructor in a light blue camp shirt leans over a laptop to help two younger ',
    permission: 'cleared',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'A high schooler teaching two younger students, robot in frame.',
  },
  mascotReference: {
    file: '00-brand-and-logo/eaglets-mascot-logo-reference.jpg',
    alt: 'The Eaglets chick mascot hatching from an egg decorated with gears.',
    permission: 'ownership-check',
    sourceEvent: 'Example',
    driveFileId: 'EXAMPLE_ID',
    brief: 'The mascot reference artwork.',
  },
} as const satisfies Record<string, MediaAsset>;

export type MediaKey = keyof typeof MEDIA;

/** Resolve an asset to its optimizable image, or null if it cannot render. */
export function resolveMedia(key: MediaKey): {
  asset: MediaAsset;
  image: ImageMetadata | null;
  canRender: boolean;
} {
  /*
    An unknown key resolves to a placeholder rather than throwing.

    In the private content repository every key in MEDIA is real, and a typo
    should be caught loudly. In this public example repository the registry is
    intentionally small while the pages still reference the full set, and the
    same is true for anyone who forks this and has not yet added their own
    photographs. Hard-failing the build in that situation makes the repository
    useless on first clone for no safety benefit: the placeholder already
    describes what belongs there, and an image that cannot be resolved is
    exactly as unpublished as one that is awaiting a release.
  */
  const asset = (MEDIA as Record<string, MediaAsset>)[key] ?? {
    file: '',
    alt: '',
    permission: 'release-required' as const,
    sourceEvent: 'unknown',
    driveFileId: '',
    brief: `No registry entry for "${key}". Add one in src/lib/media.ts.`,
  };
  const image = asset.file ? load(asset.file) : null;
  return {
    asset,
    image,
    canRender: asset.permission === 'cleared' && image !== null,
  };
}

/** Counts for the handoff doc and the media status page. */
export function mediaSummary() {
  const all = Object.values(MEDIA) as MediaAsset[];
  return {
    total: all.length,
    cleared: all.filter((a) => a.permission === 'cleared').length,
    releaseRequired: all.filter((a) => a.permission === 'release-required').length,
    ownershipCheck: all.filter((a) => a.permission === 'ownership-check').length,
  };
}
