// The link previews (LinkedIn, X, Slack): the opening itself at 1200 × 630, in each language, without the bar, the
// certificates and the button. Run `npm run dev` first, then: node scripts/og.mjs [address] [path to Chrome]
import { chromium } from 'playwright-core';

const [site = 'http://localhost:5173', executablePath] = process.argv.slice(2);
const browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' });
for (const [path, file] of [['/', 'og.jpg'], ['/ar/', 'og-ar.jpg']]) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`${site}${path}?shot&theme=dark`);
  await page.addStyleTag({ content: '.bar, .badges, .open-call, .open-calm { display: none !important } .open-panel.panel { padding-top: 0 !important } .ribbon-run { animation: none !important }' });
  await page.waitForTimeout(4000); // the 3D and the fonts
  await page.screenshot({ path: `public/${file}`, type: 'jpeg', quality: 88 });
  await page.close();
}
await browser.close();
