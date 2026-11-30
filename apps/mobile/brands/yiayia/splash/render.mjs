// Renders lettering.html to brands/yiayia/splash/<lang>-<n>.png (3×, transparent) and
// lettering.json (each picture's box in the 390 × 844 frame). Needs Playwright (not a
// dependency of the repo) and a Chromium:
//   PLAYWRIGHT=/path/to/node_modules/playwright/index.mjs CHROME=/path/to/chrome \
//     node apps/mobile/brands/yiayia/splash/render.mjs
// Re-run after changing the tagline (v2.splash.tagline) or the lettering.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const here = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
const boxes = {};
for (const lang of ['el', 'en']) {
  await page.goto(`${pathToFileURL(join(here, 'lettering.html'))}?lang=${lang}`);
  await page.waitForSelector('body[data-ready="1"]');
  boxes[lang] = [];
  for (const [i, id] of ['l1', 'l2', 'l3'].entries()) {
    const el = page.locator(`#${id}`);
    const b = await el.boundingBox();
    await el.screenshot({ path: join(here, `${lang}-${i + 1}.png`), omitBackground: true });
    const r = (n) => Math.round(n * 10) / 10;
    boxes[lang].push({ left: r(b.x), top: r(b.y), width: r(b.width), height: r(b.height) });
  }
}
await browser.close();
writeFileSync(join(here, 'lettering.json'), JSON.stringify(boxes, null, 2) + '\n');
console.log(boxes);
