/**
 * Eaglets Code: the block and Python programming app for the kit.
 *
 * Every fact about the current release lives here, so the download page and
 * the homepage can never disagree. To publish a new version:
 *
 *   1. In the eaglets-code repository, bump the version, run `npm run dist`,
 *      and publish a GitHub Release with the three installers and
 *      SHA256SUMS.txt (see that repository's README).
 *   2. Update RELEASE below from the release page: version, date, byte sizes
 *      and SHA-256 sums. Copy the sums from SHA256SUMS.txt, never by hand.
 *   3. If it has now run on a real V6 robot, set `earlyRelease` to false.
 *
 * The installers are hosted as GitHub Release assets because each is over
 * GitHub's 100 MB file limit for a Pages repository.
 */

export const SOFTWARE_NAME = 'Eaglets Code';
export const SOURCE_REPO = 'https://github.com/EagletKits/eaglets-code';

export interface Download {
  platform: 'mac-arm64' | 'mac-x64' | 'windows';
  label: string;
  /** Who should pick this one. */
  detail: string;
  file: string;
  bytes: number;
  sha256: string;
}

export const RELEASE = {
  version: '1.1.0',
  /** ISO date the release was published. */
  date: '2026-11-27',
  /**
   * True until the app has driven a real Eaglets V6 robot. Shown as a notice
   * on the download page. As of this release it has run on a real Raspberry
   * Pi Pico (installer, connect, Shell, Run/Stop, files, reconnect), but the
   * V6.2 board has not been built.
   */
  earlyRelease: true,
  downloads: [
    {
      platform: 'mac-arm64',
      label: 'Mac with Apple silicon',
      detail: 'M1 and later',
      file: 'Eaglets-Code-1.1.0-mac-arm64.dmg',
      bytes: 121_322_577,
      sha256: '48fb293f49eb53b1cd87a614b76c5ab56665d7c764bf3bdb55e836d69c6b6b09',
    },
    {
      platform: 'mac-x64',
      label: 'Mac with Intel',
      detail: 'Older Macs',
      file: 'Eaglets-Code-1.1.0-mac-x64.dmg',
      bytes: 128_474_162,
      sha256: 'e06b739034cd7086b92882f57654d48efc196e156d7202151f00e64383934323',
    },
    {
      platform: 'windows',
      label: 'Windows',
      detail: 'Windows 10 and 11, 64-bit',
      file: 'Eaglets-Code-1.1.0-win-x64.exe',
      bytes: 122_575_601,
      sha256: '162d66d933ed7b370e08e798fd21f5be41fe819de9103e157a4516aee8954d77',
    },
  ] satisfies Download[],
} as const;

export const releaseUrl = `${SOURCE_REPO}/releases/tag/v${RELEASE.version}`;
export const downloadUrl = (d: Download) => `${SOURCE_REPO}/releases/download/v${RELEASE.version}/${d.file}`;
export const checksumsUrl = `${SOURCE_REPO}/releases/download/v${RELEASE.version}/SHA256SUMS.txt`;
export const docUrl = (path: string) => `${SOURCE_REPO}/blob/v${RELEASE.version}/${path}`;

export const formatMB = (bytes: number) => `${Math.round(bytes / 1_000_000)} MB`;
export const releaseDate = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Chicago',
}).format(new Date(`${RELEASE.date}T12:00:00-06:00`));
