/**
 * Writes the web app's icons into `app/public`, from Persian Bot's original vector mark.
 *
 * The source is `app/public/persian-bot-mark.svg`, a bespoke winged-rosette emblem. Each file is the master
 * scaled down, alone on a clear ground, or on the scheme's light `background` where a platform
 * wants a square with no clear pixels in it:
 *
 * - `favicon.ico`: 16, 32 and 48 pixels, clear around the mark. A browser's tab.
 * - `icon-192.png`, `icon-512.png`: clear around the mark. An installed app's icon and splash.
 * - `icon-maskable-192.png`, `icon-maskable-512.png`: the mark inside the safe zone a phone crops a
 *   maskable icon to (a circle 80% across), on the background, so no shape a launcher cuts reaches
 *   the mark.
 * - `apple-touch-icon.png`: 180 pixels, as the maskable ones. iOS fills a clear pixel with black, so
 *   an icon added to the home screen is square and solid.
 * - `social-card.png`: the 1200×630 Open Graph/social preview, rasterized from `social-card.svg`.
 *
 * Each icon again with `-staging` in its name, the same mark in grey: no color, nothing else changed.
 * They are the upstream hosting system's staging variant; only the emblem is grey, while the square
 * background stays the scheme's background.
 *
 * `manifest.webmanifest` and `manifest-staging.webmanifest` beside them name them;
 * `bun run tokens:generate` writes both, since they carry the scheme's colors. Run this again when
 * the brand mark or light background changes:
 *
 *   bun app/scripts/web-icons.ts
 *
 * It scales in Chromium, through playwright-core (the root package's own dependency), so the steps
 * are a browser's resampling and nothing more: halved one step at a time, each step averaging the
 * pixels under it, and the last step to the size asked for.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { oklchToHex } from "../../tokens/src/color";
import { scheme } from "../../tokens/src/scheme";

const PUBLIC = join(import.meta.dir, "../public");
const MASTER = join(PUBLIC, "persian-bot-mark.svg");

/** The light page's ground, as a phone's square icon is filled with. */
const ICON_BACKGROUND = oklchToHex(scheme.light.background);
/** How much of a square icon the master takes: the maskable safe zone, a circle 80% across. */
const SAFE_ZONE = 0.8;

type Icon = {
  size: number;
  /** A solid square on the background, or the mark on a clear ground. */
  solid: boolean;
  /** The mark in grey, for the staging copy. */
  grey?: boolean;
};

const PNGS: Record<string, Omit<Icon, "grey">> = {
  "icon-192.png": { size: 192, solid: false },
  "icon-512.png": { size: 512, solid: false },
  "icon-maskable-192.png": { size: 192, solid: true },
  "icon-maskable-512.png": { size: 512, solid: true },
  "apple-touch-icon.png": { size: 180, solid: true },
};
const FAVICON_SIZES = [16, 32, 48];

/** `icon-192.png` as the staging copy's file: `icon-192-staging.png`. */
function stagingName(name: string): string {
  const dot = name.lastIndexOf(".");
  return `${name.slice(0, dot)}-staging${name.slice(dot)}`;
}

/**
 * An ICO file holding each PNG as it is, which every browser reads: a 6-byte header, a 16-byte
 * entry per image, then the images.
 */
function ico(images: { size: number; png: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, png }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map(({ png }) => png)]);
}

if (import.meta.main) {
  const master = `data:image/svg+xml;base64,${readFileSync(MASTER).toString("base64")}`;
  const browser = await chromium.launch({
    headless: true,
    args: ["--force-color-profile=srgb"],
  });
  try {
    const page = await browser.newPage();
    await page.route("**/*", (route) => route.abort());
    await page.setContent("<!doctype html><title>icons</title>");
    const render = async ({ size, solid, grey }: Icon): Promise<Buffer> => {
      const url = await page.evaluate(
        async ({ master, size, solid, grey, background, safeZone }) => {
          const image = new Image();
          image.src = master;
          await image.decode();
          const drawn = Math.round(solid ? size * safeZone : size);
          // Halve while the next half is still at least the size drawn, so no step skips pixels.
          let source: CanvasImageSource = image;
          let width = image.naturalWidth;
          while (width / 2 >= drawn) {
            width = Math.round(width / 2);
            const step = document.createElement("canvas");
            step.width = width;
            step.height = width;
            const context = step.getContext("2d");
            if (!context) throw new Error("no 2d context");
            context.imageSmoothingQuality = "high";
            context.drawImage(source, 0, 0, width, width);
            source = step;
          }
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const context = canvas.getContext("2d", { alpha: !solid });
          if (!context) throw new Error("no 2d context");
          if (solid) {
            context.fillStyle = background;
            context.fillRect(0, 0, size, size);
          }
          context.imageSmoothingQuality = "high";
          // The mark's own luminance, its color taken out: the filter only, the ground untouched.
          if (grey) context.filter = "grayscale(1)";
          const inset = (size - drawn) / 2;
          context.drawImage(source, inset, inset, drawn, drawn);
          return canvas.toDataURL("image/png");
        },
        {
          master,
          size,
          solid,
          grey: grey === true,
          background: ICON_BACKGROUND,
          safeZone: SAFE_ZONE,
        },
      );
      return Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
    };

    for (const grey of [false, true]) {
      const named = (name: string) => (grey ? stagingName(name) : name);
      for (const [name, icon] of Object.entries(PNGS)) {
        writeFileSync(
          join(PUBLIC, named(name)),
          await render({ ...icon, grey }),
        );
        console.log(`wrote app/public/${named(name)}`);
      }
      const frames = [];
      for (const size of FAVICON_SIZES)
        frames.push({ size, png: await render({ size, solid: false, grey }) });
      writeFileSync(join(PUBLIC, named("favicon.ico")), ico(frames));
      console.log(`wrote app/public/${named("favicon.ico")}`);
    }

    const card = readFileSync(
      join(PUBLIC, "social-card.svg"),
      "utf8",
    ).replaceAll('href="/persian-bot-mark.svg"', `href="${master}"`);
    await page.setViewportSize({ width: 1200, height: 630 });
    await page.setContent(
      `<!doctype html><html><head><style>html,body{margin:0;width:1200px;height:630px;overflow:hidden}</style></head><body>${card}</body></html>`,
    );
    await page
      .locator("svg")
      .screenshot({ path: join(PUBLIC, "social-card.png") });
    console.log("wrote app/public/social-card.png");
  } finally {
    await browser.close();
  }
}
