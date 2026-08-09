#!/usr/bin/env node
/**
 * Generates the raster assets referenced by every page's <head>:
 *
 *   public/favicon-32.png            32x32 browser tab icon
 *   public/favicon-192.png           192x192 for Android home screens
 *   public/apple-touch-icon.png      180x180 iOS home screen
 *   public/social/eaglets-default.jpg 1200x630 Open Graph card
 *
 * All four are composed from the ORGANIZATION'S OWN LOGO — no redrawing. The
 * mark has a black outline and a white body, which disappears against a light
 * browser tab strip, so the icons set it on the brand midnight ground. That is
 * a background treatment, not a modification of the artwork.
 *
 * These were 404ing on every page until this existed — caught by the console
 * error check in scripts/check-performance.mjs, not by the build, because a
 * missing static asset is not a build error.
 *
 *   npm run generate:icons
 *
 * Re-run after changing the logo or the social card. Outputs are committed so a
 * normal build needs no browser.
 */

import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');
import { existsSync } from 'node:fs';

/*
  Browser resolution, in priority order:
    1. CHROME_PATH, if set and real
    2. the local Google Chrome install (macOS dev machines)
    3. whatever Playwright downloaded (`npx playwright-core install chromium`),
       which is the CI case — passing undefined lets Playwright resolve it.
*/
function resolveBrowser() {
  const explicit = process.env.CHROME_PATH;
  if (explicit && existsSync(explicit)) return explicit;
  const macChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (existsSync(macChrome)) return macChrome;
  return undefined;
}

const logoPath = join(root, 'src/assets/brand/eaglets-logo.png');
const logoDataUri = `data:image/png;base64,${readFileSync(logoPath).toString('base64')}`;

/*
  Icon markup: the official mark centred on the brand ground.

  SIZE IS NOT A SCALE FACTOR HERE, and that is the whole point of this function.

  The first version rendered one layout at three sizes: mark at 78% on a tile
  rounded to 22%. Checked at actual size on 9 August 2026, the 192 was excellent
  and the 32 was mud — the tab icon is 32 device pixels, and at that size the
  mascot's eyes, beak and the gear pattern on the egg collapse into noise. It
  read as a grey smudge on navy, which is worse than no icon: a blank tab is
  neutral, an unreadable one looks broken.

  Two changes below, both applying only at the small end:

    ZOOM. Rather than fit the whole mascot — body, wings, patterned egg — the
    small icon scales the artwork up and lets the egg base crop away, keeping
    the head and face. A recognisable face at 32px beats a complete figure that
    is illegible. This is the standard responsive-favicon treatment; it is a
    crop of the official artwork, not a redraw.

    SQUARE CORNERS. A 22% radius eats roughly 3px per corner at this size, and
    browsers already round and mask tab icons themselves. Straight edges buy
    back the pixels.

  Anything 128px and over keeps the original full-figure lockup, which is what
  home screens and install prompts show.
*/
const iconHtml = (size) => {
  const small = size < 128;
  /*
    Tuned by rendering and looking, not by arithmetic. 1.34 with a downward
    shift was tried first and cropped the top of the head off — the face has to
    sit fully inside the frame or the icon reads as a blob. 1.06 keeps the head
    and wings whole and lets only the very bottom of the egg fall away.
  */
  const scale = small ? 1.06 : 0.78;
  const radius = small ? 0 : Math.round(size * 0.22);
  // Negative lifts the artwork up, cropping the egg base rather than the face.
  const shift = small ? -Math.round(size * 0.06) : 0;

  return `<!doctype html><html><head><style>
  html,body{margin:0;padding:0;width:${size}px;height:${size}px;overflow:hidden}
  .bg{width:${size}px;height:${size}px;background:#0B1633;
      border-radius:${radius}px;overflow:hidden;
      display:flex;align-items:center;justify-content:center}
  img{width:${Math.round(size * scale)}px;height:${Math.round(size * scale)}px;
      object-fit:contain;display:block;transform:translateY(${shift}px)}
</style></head><body><div class="bg"><img src="${logoDataUri}" alt=""></div></body></html>`;
};

const browser = await chromium.launch({ executablePath: resolveBrowser() });

/* ------------------------------------------------------------------ icons */
for (const [size, filename] of [
  /*
    16 is rendered rather than left to the browser. Given only a 32, browsers
    downscale it themselves for the tab strip and small-icon contexts, and their
    resampling is poor on fine detail — the zoomed crop below survives it far
    better when it is rasterised at the target size directly.
  */
  [16, 'favicon-16.png'],
  [32, 'favicon-32.png'],
  [192, 'favicon-192.png'],
  [512, 'favicon-512.png'],
  [180, 'apple-touch-icon.png'],
]) {
  const context = await browser.newContext({
    viewport: { width: size, height: size },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.setContent(iconHtml(size), { waitUntil: 'load' });
  await page.waitForTimeout(150);
  await page.screenshot({ path: join(publicDir, filename), omitBackground: false });
  await context.close();
  console.log(`  wrote public/${filename} (${size}×${size})`);
}

/* ------------------------------------------- social/eaglets-default.jpg ---- */
{
  const socialDir = join(publicDir, 'social');
  if (!existsSync(socialDir)) mkdirSync(socialDir, { recursive: true });

  /*
    The card uses the V3.6 kit photograph — cleared for use, no identifiable
    people. Section 6.6 rules out an unreleased image of a minor, and Section 8.4
    asks for a social image showing the robot and a learning interaction. Until
    a release-cleared interaction photo exists, the hardware is the honest choice.
  */
  const kitPhoto = join(root, 'src/assets/media/03-kit-and-engineering/kit-version-3-6.jpg');
  const kitDataUri = `data:image/jpeg;base64,${readFileSync(kitPhoto).toString('base64')}`;

  const context = await browser.newContext({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.setContent(
    `<!doctype html><html><head><style>
      *{margin:0;padding:0;box-sizing:border-box}
      body{width:1200px;height:630px;display:grid;grid-template-columns:1.05fr 1fr;
        background:#0B1633;color:#fff;overflow:hidden;
        font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
      .copy{padding:56px 56px;display:flex;flex-direction:column;justify-content:center}
      .logo{width:78px;height:78px;object-fit:contain;margin-bottom:28px;
        background:#FCFBF7;border-radius:16px;padding:6px}
      .eyebrow{font-size:19px;letter-spacing:.14em;text-transform:uppercase;
        color:#FFC857;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;margin-bottom:26px}
      h1{font-size:60px;line-height:1.03;letter-spacing:-.025em;font-weight:800;margin-bottom:26px}
      p{font-size:25px;line-height:1.45;color:#EAF6FF;opacity:.9;max-width:19ch}
      .rule{margin-top:36px;height:5px;width:112px;background:#2F80ED;border-radius:99px}
      .shot{position:relative;overflow:hidden}
      .shot img{width:100%;height:100%;object-fit:cover;display:block}
      .shot::after{content:"";position:absolute;inset:0;
        background:linear-gradient(90deg,#0B1633 0%,rgba(11,22,51,0) 32%)}
     </style></head><body>
      <div class="copy">
        <img class="logo" src="${logoDataUri}" alt="">
        <div class="eyebrow">Student-built robotics</div>
        <h1>Build a robot.<br>Learn how it thinks.</h1>
        <p>Hands-on robotics for grades 3&ndash;8.</p>
        <div class="rule"></div>
      </div>
      <div class="shot"><img src="${kitDataUri}" alt=""></div>
     </body></html>`,
    { waitUntil: 'load' }
  );
  await page.waitForTimeout(300);
  await page.screenshot({
    path: join(publicDir, 'social/eaglets-default.jpg'),
    type: 'jpeg',
    quality: 88,
  });
  await context.close();
  console.log('  wrote public/social/eaglets-default.jpg (1200×630)');
}

await browser.close();
console.log('');
