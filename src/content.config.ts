import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/* ==========================================================================
   Eaglets content schemas

   Goal E of the blueprint is to preserve institutional knowledge: program,
   kit, story, and leadership information lives in structured content rather
   than duplicate HTML pages, so a new officer can change a date without
   touching a layout.

   These schemas also carry the blueprint's editorial rules. The repeated
   instruction across Sections 2, 9, 11, and 13 is that unverified facts must
   not reach the public site, so verification is modeled as data and checked at
   build time. A file that fails a rule below breaks `npm run build` with a
   named error instead of quietly publishing a claim nobody can support.
   ========================================================================== */

/**
 * Every document carries a publication state. Only `published` renders.
 * `review` is the holding pen for content written but not yet fact-checked.
 */
const publishState = z.enum(['draft', 'review', 'published']).default('draft');

/**
 * The evidence record behind any number the site prints.
 *
 * Section 11.3 sets an evidence hierarchy and Section 11.4 lists what the
 * internal register must track. Section 2.6 is blunt about the consequence of
 * skipping it: the "12 camps" and "10,000 participants" figures in the
 * sponsorship materials are not supported by a clean register and must not be
 * published. Making evidence a required field is how that rule survives a
 * change of officers.
 */
const evidence = z.object({
  /** Ordered strongest to weakest, matching Section 11.3. */
  sourceType: z.enum([
    'attendance-register',
    'program-report',
    'host-confirmation',
    'participant-survey',
    'learning-measure',
    'public-coverage',
    'internal-estimate',
  ]),
  /** Where the number came from — a file name, a report, a URL. */
  sourceDocument: z.string().min(1),
  /**
   * How it was counted. Section 11.3 forbids adding repeat attendees across
   * sessions as new participants unless the label says "participant sessions",
   * so the method has to be written down.
   */
  countingMethod: z.string().min(1),
  recordedOn: z.coerce.date(),
  /** The person accountable for this figure. */
  owner: z.string().min(1),
});

/** A number cleared for public display. Evidence is not optional. */
const statistic = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  /** Optional qualifier, e.g. "across 2025 programs". */
  qualifier: z.string().optional(),
  evidence,
  /**
   * Section 16.3 requires a second reviewer on every published metric, and
   * Section 16.7 fails the build for "a statistic public without a source and
   * verification date". One person's arithmetic is not evidence.
   */
  verifiedBy: z.string().optional(),
  verifiedDate: z.coerce.date().optional(),
});

/**
 * Image with the permission trail Section 6.6 requires.
 * Programs serve students in grades 3-8, so an identifiable minor without a
 * release is a hard build failure, not a warning.
 */
const image = z.object({
  src: z.string().min(1),
  /** Section 2.4 found 18 images with no alt text on the current site. */
  alt: z.string().min(1),
  credit: z.string().optional(),
  caption: z.string().optional(),
  /** Does the frame contain an identifiable minor? */
  showsIdentifiableMinor: z.boolean().default(false),
  /** Is a signed release on file? */
  releaseOnFile: z.boolean().default(false),
  /** Where that release lives. */
  releaseReference: z.string().optional(),
});

const imageRequiringRelease = image.superRefine((img, ctx) => {
  if (img.showsIdentifiableMinor && !img.releaseOnFile) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        `Image "${img.src}" shows an identifiable minor but has no release on ` +
        `file. Set releaseOnFile: true with a releaseReference, crop the ` +
        `subject out, or choose a different photo. (Section 6.6)`,
    });
  }
});

/**
 * A claim the blueprint marked [VERIFY BEFORE PUBLISHING].
 *
 * Attaching one of these to a document lets an author write the sentence now
 * and have the build refuse to publish it until someone confirms it.
 */
const pendingVerification = z.object({
  claim: z.string().min(1),
  /** Who has to confirm it — a role, not a person, so it survives turnover. */
  confirmedBy: z.string().min(1),
  resolved: z.boolean().default(false),
  resolvedOn: z.coerce.date().optional(),
  note: z.string().optional(),
});

/** Fields shared by every collection. */
const base = {
  title: z.string().min(1),
  /** Used in <meta name="description"> and card summaries. */
  summary: z.string().min(1).max(320),
  publishState,
  /**
   * Shown to visitors. Section 9.3 requires a "last updated" date on every
   * program page, and Section 7.3 puts one in the footer.
   */
  updated: z.coerce.date(),
  /** Role accountable for keeping this page true. */
  owner: z.string().min(1),
  /** Unresolved items block publication. */
  verify: z.array(pendingVerification).default([]),
  noindex: z.boolean().default(false),
};

/**
 * Structural type for a Zod refinement context.
 *
 * Zod 4 does not export `RefinementCtx` under a stable public name, and its
 * real `addIssue` signature is a large overloaded union keyed on issue code.
 * Reproducing that union here would break on any minor Zod upgrade, so the
 * parameter is deliberately untyped at this one boundary. The issue objects
 * constructed below are still checked against Zod at runtime.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RefinementCtx = { addIssue: (issue: any) => void };

/**
 * Nothing with an open verification item may reach `published`.
 * This is the single most important rule in the file — it is what stops a
 * plausible-but-unconfirmed founder list, headcount, or partnership
 * description from going live.
 */
function blockUnverifiedPublication(
  data: {
    publishState: string;
    verify: Array<{ claim: string; resolved: boolean; confirmedBy: string }>;
  },
  ctx: RefinementCtx
) {
  if (data.publishState !== 'published') return;
  const open = data.verify.filter((v) => !v.resolved);
  if (open.length > 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['publishState'],
      message:
        `Cannot publish with ${open.length} unresolved [VERIFY BEFORE ` +
        `PUBLISHING] item(s):\n` +
        open.map((v) => `    - ${v.claim} (needs: ${v.confirmedBy})`).join('\n') +
        `\n  Either resolve them or set publishState to 'review'.`,
    });
  }
}

/* --------------------------------------------------------------------------
   Programs — Section 9
   -------------------------------------------------------------------------- */

/** The controlled vocabulary from the Section 9.2 table. No free text. */
export const PROGRAM_STATUSES = [
  'draft',
  'coming-soon',
  'open',
  'waitlist',
  'closed',
  'in-progress',
  'completed',
  'canceled',
] as const;

const programs = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/programs' }),
  schema: z
    .object({
      ...base,
      status: z.enum(PROGRAM_STATUSES),
      /** Short format label for cards, e.g. "Four-Saturday camp". */
      format: z.string().min(1),
      /** Section 9.4 requires grades on every card. */
      grades: z.object({ low: z.number().int().min(1), high: z.number().int().max(12) }),
      /** Section 9.3: eligibility or geographic limits, stated plainly. */
      eligibility: z.string().optional(),

      /** Every session date, so a multi-session camp cannot be shown as one day. */
      sessions: z
        .array(
          z.object({
            date: z.coerce.date(),
            startTime: z.string().optional(),
            endTime: z.string().optional(),
            note: z.string().optional(),
          })
        )
        .default([]),
      /** IANA zone. Section 9.3 requires a time zone, not a bare clock time. */
      timeZone: z.string().default('America/Chicago'),
      /** Section 9.3: must state whether all sessions are expected. */
      attendanceExpectation: z.string().optional(),

      location: z
        .object({
          name: z.string().min(1),
          city: z.string().min(1),
          state: z.string().default('TX'),
          arrivalInstructions: z.string().optional(),
        })
        .optional(),

      capacity: z.number().int().positive().optional(),
      /** Free text so "$0" and "Free, kit included" are both expressible. */
      cost: z.string().optional(),
      scholarship: z.string().optional(),
      registrationDeadline: z.coerce.date().optional(),
      registrationUrl: z.string().url().optional(),
      /** Fallback when registration is not open. */
      interestListUrl: z.string().url().optional(),

      provided: z.array(z.string()).default([]),
      bring: z.array(z.string()).default([]),
      /**
       * Section 9.3 is explicit that the site must not ask for diagnoses or
       * medical details in a public form — only how to start the conversation.
       */
      accommodationsProcess: z.string().optional(),
      supervision: z
        .object({
          hostOrganization: z.string().optional(),
          adultLead: z.string().optional(),
          checkInPolicy: z.string().optional(),
        })
        .optional(),

      faqs: z.array(z.object({ q: z.string().min(1), a: z.string().min(1) })).default([]),
      /**
       * Key into the MEDIA registry in src/lib/media.ts, same convention as
       * kit-versions. The registry carries its own permission gate, so a photo
       * renders only when cleared — independently of this entry's own state.
       *
       * Prefer this over `heroImage` below. `heroImage` takes a raw path and
       * duplicates the permission fields the registry already tracks, which is
       * how a program page ended up with a hardcoded photo that ignored
       * whatever the entry actually specified.
       */
      mediaKey: z.string().optional(),
      heroImage: imageRequiringRelease.optional(),
      gallery: z.array(imageRequiringRelease).default([]),
      /** Marks a past program that should render as a case study. */
      caseStudy: z.boolean().default(false),
      featured: z.boolean().default(false),
    })
    .superRefine((data, ctx) => {
      blockUnverifiedPublication(data, ctx);

      /**
       * Section 9.2, verbatim: "The build should refuse to publish a program in
       * Open status without a registration URL, dates, location, and update
       * date." This is that refusal.
       */
      if (data.publishState === 'published' && data.status === 'open') {
        const missing: string[] = [];
        if (!data.registrationUrl) missing.push('registrationUrl');
        if (data.sessions.length === 0) missing.push('sessions (at least one date)');
        if (!data.location) missing.push('location');
        if (!data.cost) missing.push('cost');
        if (missing.length > 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['status'],
            message:
              `A program with status "open" cannot publish without: ` +
              `${missing.join(', ')}. A parent needs all of these to decide. ` +
              `(Section 9.2)`,
          });
        }
      }

      /** Waitlist and coming-soon still need somewhere to send people. */
      if (
        data.publishState === 'published' &&
        (data.status === 'coming-soon' || data.status === 'waitlist') &&
        !data.interestListUrl
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['interestListUrl'],
          message:
            `Status "${data.status}" needs an interestListUrl so the page has a ` +
            `real next action instead of a dead end. (Sections 8.4, 9.5)`,
        });
      }

      /** Section 2.6: do not imply a 2026 Camp Code edition is scheduled. */
      if (data.caseStudy && ['open', 'coming-soon', 'waitlist'].includes(data.status)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['caseStudy'],
          message:
            `A past-program case study cannot also advertise open or upcoming ` +
            `registration. Split it into two entries. (Section 2.6)`,
        });
      }
    }),
});

/* --------------------------------------------------------------------------
   People — Sections 2.3 and 13.4
   -------------------------------------------------------------------------- */

const people = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/people' }),
  schema: z
    .object({
      ...base,
      name: z.string().min(1),
      role: z.string().min(1),
      /** One sentence on what the role is responsible for. */
      responsibility: z.string().min(1),
      group: z.enum(['leadership', 'alumni', 'adviser', 'founder']),
      schoolYear: z.string().optional(),
      termStart: z.coerce.date().optional(),
      termEnd: z.coerce.date().optional(),
      /**
       * Section 2.3: do not publish a name until the person has confirmed it.
       * Officers are students; several are minors.
       */
      nameApprovedForPublication: z.boolean().default(false),
      photo: imageRequiringRelease.optional(),
      photoPermission: z.boolean().default(false),
      /** Section 13.4: no personal email, phone, or social by default. */
      contact: z
        .object({
          roleBasedEmail: z.string().email().optional(),
        })
        .default({}),
      bio: z.string().optional(),
      /** Set when someone is known to be departing (Section 2.3). */
      departing: z.boolean().default(false),
      order: z.number().int().default(100),
    })
    .superRefine((data, ctx) => {
      blockUnverifiedPublication(data, ctx);

      if (data.publishState === 'published' && !data.nameApprovedForPublication) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['nameApprovedForPublication'],
          message:
            `"${data.name}" has not approved publication of their name. ` +
            `Section 2.3: publish a role-based structure instead of a name ` +
            `that has not been confirmed.`,
        });
      }

      if (data.publishState === 'published' && data.photo && !data.photoPermission) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['photoPermission'],
          message: `Photo of "${data.name}" is attached without photoPermission.`,
        });
      }

      /** A personal address in a role field is the mistake this catches. */
      const email = data.contact.roleBasedEmail;
      if (email && /gmail\.com$|yahoo\.|hotmail\./i.test(email)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['contact', 'roleBasedEmail'],
          message:
            `"${email}" looks like a personal address. Section 12.4 and 13.4 ` +
            `require a role-based contact that survives officer turnover.`,
        });
      }
    }),
});

/* --------------------------------------------------------------------------
   Partners — Section 13.5
   -------------------------------------------------------------------------- */

const partners = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/partners' }),
  schema: z
    .object({
      ...base,
      name: z.string().min(1),
      /**
       * Section 13.5: 'in partnership with' must not be a catch-all. Each
       * relationship is typed so the page cannot blur a funder into a host.
       */
      category: z.enum([
        'program-host',
        'funding-partner',
        'education-partner',
        'technical-partner',
        'media-coverage',
      ]),
      /** The exact wording the partner approved. */
      approvedDescription: z.string().min(1),
      logo: image.optional(),
      logoPermission: z.boolean().default(false),
      url: z.string().url().optional(),
      relationshipStart: z.coerce.date(),
      relationshipReviewBy: z.coerce.date(),
      permissionSource: z.string().min(1),
      internalOwner: z.string().min(1),
    })
    .superRefine((data, ctx) => {
      blockUnverifiedPublication(data, ctx);

      if (data.publishState === 'published' && data.logo && !data.logoPermission) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['logoPermission'],
          message:
            `Logo for "${data.name}" has no recorded permission. Section 12.4: ` +
            `every logo needs sponsor permission.`,
        });
      }
    }),
});

/* --------------------------------------------------------------------------
   Sponsors — Sections 12.4 and 16.4

   Kept separate from `partners` because a sponsorship is a dated commercial
   arrangement with a benefit schedule, not a relationship description. Section
   12.4: every sponsorship needs a start and end date, logo prominence must match
   a written benefit schedule, and a logo may not appear without permission.
   -------------------------------------------------------------------------- */

const sponsors = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx,json}', base: './src/content/sponsors' }),
  schema: z
    .object({
      ...base,
      name: z.string().min(1),
      /** Section 12.4 tiers. All four are pending re-confirmation. */
      level: z.enum(['golden-eagle', 'soaring-eagle', 'fledgling', 'nestling', 'in-kind']),
      logo: image.optional(),
      logoPermission: z.boolean().default(false),
      website: z.string().url().optional(),
      /** Section 12.4: links are reviewed for safety and relevance. */
      linkApproved: z.boolean().default(false),
      /** The wording the sponsor agreed to. */
      relationshipText: z.string().min(1),
      startDate: z.coerce.date(),
      endDate: z.coerce.date(),
      owner_role: z.string().default('Director of Business Affairs'),
      active: z.boolean().default(false),
    })
    .superRefine((data, ctx) => {
      blockUnverifiedPublication(data, ctx);

      if (data.endDate <= data.startDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['endDate'],
          message: 'endDate must be after startDate.',
        });
      }

      if (data.publishState !== 'published') return;

      if (data.logo && !data.logoPermission) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['logoPermission'],
          message:
            `Logo for "${data.name}" has no recorded permission. Section 12.4: ` +
            `every logo needs sponsor permission.`,
        });
      }

      if (data.website && !data.linkApproved) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['linkApproved'],
          message:
            `The outbound link for "${data.name}" has not been reviewed. ` +
            `Section 12.4 requires links to be checked for safety and relevance.`,
        });
      }

      /*
        Section 16.7, verbatim: the build should fail when "a sponsor is active
        after its end date". Recognition ends when the term ends — leaving a
        logo up past its agreed date misrepresents the sponsor as a current
        supporter.

        Compared at build time, so the nightly CI rebuild is what actually
        catches an expiry the day after it happens.
      */
      if (data.active && data.endDate < new Date()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['active'],
          message:
            `Sponsorship for "${data.name}" ended ${data.endDate
              .toISOString()
              .slice(0, 10)} but is still marked active. Renew the term or set ` +
            `active: false. (Section 16.7)`,
        });
      }
    }),
});

/* --------------------------------------------------------------------------
   Kit versions — Section 10.5
   -------------------------------------------------------------------------- */

const kitVersions = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/kit-versions' }),
  schema: z
    .object({
      ...base,
      version: z.string().min(1),
      approximateDate: z.string().min(1),
      /** The four narrative fields Section 10.5 asks for. */
      problem: z.string().min(1),
      changed: z.string().min(1),
      learned: z.string().min(1),
      responsibleOfficer: z.string().min(1),
      /**
       * Key into the MEDIA registry in src/lib/media.ts. The registry carries
       * its own permission gate, so a photo renders only when cleared —
       * independently of whether this entry's prose has been signed off.
       */
      mediaKey: z.string().optional(),
      photo: imageRequiringRelease.optional(),
      isCurrent: z.boolean().default(false),
      order: z.number().int(),
      /**
       * Section 10.7: a component list or code sample needs sign-off from the
       * Electrical and Software Officer or Director of Technicians, and a
       * second person must run any published code on the current kit.
       */
      technicalReview: z
        .object({
          reviewedBy: z.string().optional(),
          reviewedOn: z.coerce.date().optional(),
          testedOnCurrentKit: z.boolean().default(false),
        })
        .default({ testedOnCurrentKit: false }),
    })
    .superRefine((data, ctx) => {
      blockUnverifiedPublication(data, ctx);
      if (data.publishState === 'published' && !data.technicalReview.reviewedBy) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['technicalReview', 'reviewedBy'],
          message:
            `Kit version "${data.version}" needs technical sign-off before ` +
            `publication. (Section 10.7)`,
        });
      }
    }),
});

/* --------------------------------------------------------------------------
   Stories — Section 11.6
   -------------------------------------------------------------------------- */

const stories = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/stories' }),
  schema: z
    .object({
      ...base,
      subject: z.string().min(1),
      subjectRole: z.string().optional(),
      /** The Section 11.6 narrative pattern, as fields. */
      startingPoint: z.string().min(1),
      challenge: z.string().min(1),
      whatTheyBuilt: z.string().min(1),
      whatChanged: z.string().min(1),
      quote: z.string().optional(),
      photo: imageRequiringRelease.optional(),
      /** Section 11.6 requires direct permission and approved wording. */
      permissionOnFile: z.boolean().default(false),
      quoteApproved: z.boolean().default(false),
      featured: z.boolean().default(false),
    })
    .superRefine((data, ctx) => {
      blockUnverifiedPublication(data, ctx);

      if (data.publishState === 'published' && !data.permissionOnFile) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['permissionOnFile'],
          message:
            `Story about "${data.subject}" has no permission on file. ` +
            `(Section 11.6)`,
        });
      }
      if (data.publishState === 'published' && data.quote && !data.quoteApproved) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['quoteApproved'],
          message: `The quote attributed to "${data.subject}" is not approved.`,
        });
      }
    }),
});

/* --------------------------------------------------------------------------
   Press — Section 11.7
   -------------------------------------------------------------------------- */

const press = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx,json}', base: './src/content/press' }),
  schema: z.object({
    ...base,
    publication: z.string().min(1),
    headline: z.string().min(1),
    publishedOn: z.coerce.date(),
    url: z.string().url(),
    /**
     * Section 11.7: write an original summary. Do not copy article text or
     * images without permission.
     */
    originalSummary: z.string().min(1).max(400),
  }),
});

/* --------------------------------------------------------------------------
   Resources — Section 14.3
   -------------------------------------------------------------------------- */

const resources = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/resources' }),
  schema: z
    .object({
      ...base,
      category: z.enum([
        'start-here',
        'kit-setup',
        'scratch',
        'python',
        'electronics',
        'sensors-movement',
        'challenges',
        'troubleshooting',
        'teacher-volunteer',
        'archived',
      ]),
      audience: z.enum(['student', 'volunteer', 'teacher', 'parent']),
      difficulty: z.enum(['intro', 'building', 'advanced']),
      estimatedMinutes: z.number().int().positive(),
      kitVersion: z.string().min(1),
      softwareVersion: z.string().optional(),
      format: z.enum(['guide', 'video', 'pdf', 'code', 'slide-deck', 'worksheet']),
      author: z.string().min(1),
      /** Section 14.4: nothing publishes without a current-kit test. */
      lastTested: z.coerce.date().optional(),
      /**
       * Section 16.5 and 24.4: when this resource must be re-tested. The
       * freshness check (`npm run check:freshness`) reports anything past due,
       * because a tutorial that silently drifts out of date costs a student an
       * hour before they work out the problem is not them.
       */
      nextReview: z.coerce.date().optional(),
      downloadUrl: z.string().optional(),
      accessibilityNotes: z.string().optional(),
      license: z.string().default('All rights reserved — contact Eaglets for reuse'),
    })
    .superRefine((data, ctx) => {
      blockUnverifiedPublication(data, ctx);

      /** The Section 14.4 publishing standard, enforced. */
      if (data.publishState === 'published' && data.category !== 'archived') {
        if (!data.lastTested) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['lastTested'],
            message:
              `Resource "${data.title}" has never been tested on the current ` +
              `kit. Section 14.4 requires a current-kit test before publishing.`,
          });
        }
      }
    }),
});

/* --------------------------------------------------------------------------
   Officer roles — Section 12.3
   -------------------------------------------------------------------------- */

const roles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/roles' }),
  schema: z
    .object({
      ...base,
      roleName: z.string().min(1),
      openStatus: z.enum(['open', 'filled', 'closing-soon', 'not-recruiting']),
      purpose: z.string().min(1),
      responsibilities: z.array(z.string().min(1)).min(1),
      weeklyHours: z.string().min(1),
      eventCommitment: z.string().min(1),
      requiredSkills: z.array(z.string()).default([]),
      preferredSkills: z.array(z.string()).default([]),
      /**
       * Section 12.3 requires PCD to be spelled out in plain language on first
       * use. The expansion itself is still unconfirmed, so this stays optional
       * and any role that sets it must carry a verification item.
       */
      pcdExpectation: z.string().optional(),
      trainingProcess: z.string().optional(),
      applicationDeadline: z.coerce.date().optional(),
      interviewPeriod: z.string().optional(),
      decisionDate: z.coerce.date().optional(),
      termStart: z.coerce.date().optional(),
      termEnd: z.coerce.date().optional(),
      applicationUrl: z.string().url().optional(),
      order: z.number().int().default(100),
    })
    .superRefine((data, ctx) => {
      blockUnverifiedPublication(data, ctx);
      if (data.publishState === 'published' && data.openStatus === 'open' && !data.applicationUrl) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['applicationUrl'],
          message: `Role "${data.roleName}" is open but has no application link.`,
        });
      }
    }),
});

/* --------------------------------------------------------------------------
   Announcements — Section 7.4
   -------------------------------------------------------------------------- */

const announcements = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx,json}', base: './src/content/announcements' }),
  schema: z
    .object({
      ...base,
      message: z.string().min(1).max(180),
      linkLabel: z.string().optional(),
      linkHref: z.string().optional(),
      /**
       * Section 7.4: every announcement must have an expiration date, and
       * expired announcements disappear automatically during the build.
       * Section 8.2: never leave an expired registration banner online.
       */
      startsOn: z.coerce.date(),
      expiresOn: z.coerce.date(),
      priority: z.number().int().default(100),
    })
    .superRefine((data, ctx) => {
      blockUnverifiedPublication(data, ctx);
      if (data.expiresOn <= data.startsOn) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['expiresOn'],
          message: 'expiresOn must be after startsOn.',
        });
      }
      if (data.linkHref && !data.linkLabel) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['linkLabel'],
          message:
            'An announcement link needs a descriptive label. Section 9.4 rules ' +
            'out vague labels where a clearer action exists.',
        });
      }
    }),
});

/* --------------------------------------------------------------------------
   Updates — /updates/[slug]
   -------------------------------------------------------------------------- */

const updates = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/updates' }),
  schema: z
    .object({
      ...base,
      publishedOn: z.coerce.date(),
      heroImage: imageRequiringRelease.optional(),
    })
    .superRefine(blockUnverifiedPublication),
});

/* --------------------------------------------------------------------------
   Impact figures — Section 11.4
   Kept separate from prose so a number can be retired in one place.
   -------------------------------------------------------------------------- */

const impactFigures = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx,json}', base: './src/content/impact-figures' }),
  schema: z
    .object({
      ...base,
      figures: z.array(statistic).min(1),
    })
    .superRefine((data, ctx) => {
      blockUnverifiedPublication(data, ctx);

      /**
       * Section 11.3: an internal estimate must never be presented as a
       * completed count. If the only evidence is an estimate, the figure stays
       * internal.
       */
      for (const [i, fig] of data.figures.entries()) {
        if (data.publishState !== 'published') continue;

        if (fig.evidence.sourceType === 'internal-estimate') {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['figures', i],
            message:
              `Figure "${fig.label}: ${fig.value}" rests only on an internal ` +
              `estimate. Section 11.3 forbids presenting a projection as a ` +
              `completed count. Keep it in review until the register supports it.`,
          });
        }

        /* Section 16.7: no public statistic without a verification date. */
        if (!fig.verifiedBy || !fig.verifiedDate) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['figures', i],
            message:
              `Figure "${fig.label}: ${fig.value}" has no second-reviewer ` +
              `verification. Section 16.3 requires verifiedBy and verifiedDate ` +
              `before a number is published.`,
          });
        }
      }
    }),
});

export const collections = {
  programs,
  people,
  partners,
  sponsors,
  kitVersions,
  stories,
  press,
  resources,
  roles,
  announcements,
  updates,
  impactFigures,
};
