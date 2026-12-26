// The link previews (LinkedIn, X, Slack): the opening itself at 1200 × 630, in each language, without the bar, the
// certificates and the button. Run `npm run dev` first, then: node scripts/og.mjs [address] [path to Chrome]
import { chromium } from 'playwright-core';

const [site = 'http://localhost:5173', executablePath] = process.argv.slice(2);
const browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' });
for (const [path, file] of [['/', 'og.jpg'], ['/ar/', 'og-ar.jpg']]) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`${site}${path}?shot&theme=dark`);
  // Use the actual poster, with the site's signature in place of interactive controls.
  await page.addStyleTag({ content: `
    .bar, .open-credentials, .open-call, .gl { display: none !important }
    .open-panel.panel { padding: 0 44px !important }
    .signature { display: flex; align-items: center; justify-content: center; gap: 14px;
      margin-bottom: 36px; font: 500 32px/1.2 var(--text-face); }
    .signature svg { width: 46px; height: 46px; fill: currentColor }
    .open-setup { font-size: 34px; margin-bottom: 20px }
    .open-title { font-size: 104px }
    .open-title:lang(ar) { font-size: 112px }
    .open-text { margin-top: 26px; font-size: 30px; max-width: 52ch }
  ` });
  await page.evaluate(async () => {
    const signature = document.createElement('div');
    signature.className = 'signature';
    signature.append(document.querySelector('.wordmark svg').cloneNode(true), document.querySelector('meta[name=author]').content);
    document.querySelector('.open-words').prepend(signature);
    await document.fonts.ready;
  });
  await page.screenshot({ path: `public/${file}`, type: 'jpeg', quality: 94, animations: 'disabled', caret: 'initial' });
  await page.close();
}
await browser.close();
