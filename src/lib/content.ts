/**
 * Content visibility.
 *
 * The default rule is strict: only `publishState: 'published'` renders. That is
 * what keeps unverified claims off the public site.
 *
 * Officers still need to see their drafts laid out before an adviser signs off,
 * so `PREVIEW_CONTENT=1 npm run dev` also renders `review` content, marked with
 * a visible banner.
 *
 * The escape hatch is deliberately impossible to ship. `import.meta.env.DEV` is
 * only true under `astro dev`; a static build always evaluates it as false, so
 * setting the variable in CI does nothing. There is no flag that publishes
 * unverified content.
 */

export const PREVIEW_MODE =
  import.meta.env.DEV && import.meta.env.PREVIEW_CONTENT === '1';

type HasPublishState = { data: { publishState: string } };

/** True when an entry may be rendered in the current mode. */
export function isVisible(entry: HasPublishState): boolean {
  if (entry.data.publishState === 'published') return true;
  return PREVIEW_MODE && entry.data.publishState === 'review';
}

/** Filter a collection down to what may render. */
export function visible<T extends HasPublishState>(entries: T[]): T[] {
  return entries.filter(isVisible);
}

/** True when this entry is only on screen because preview mode is on. */
export function isPreviewOnly(entry: HasPublishState): boolean {
  return PREVIEW_MODE && entry.data.publishState !== 'published';
}
