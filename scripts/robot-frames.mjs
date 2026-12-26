// Run with `node scripts/robot-frames.mjs` after changing the robot or its camera keys.
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const server = await createServer({
  configFile: false, cacheDir: 'node_modules/.vite-frames',
  optimizeDeps: { entries: ['src/scene/scene.ts'] },
  server: { port: 0, host: '127.0.0.1' },
});
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 448 } });
  const url = server.resolvedUrls.local[0];
  await page.route(url, route => route.fulfill({ contentType: 'text/html', body: `<!doctype html>
    <canvas style="width:320px;height:448px"></canvas>
    <script type="module">
      import { createStage } from '/src/scene/scene.ts';
      import { poses } from '/src/scene/frames.ts';
      window.poses = poses;
      window.stage = createStage(document.querySelector('canvas'));
    </script>` }));
  await page.goto(url);
  const data = await page.evaluate(async () => {
    const { stage, poses } = window;
    await stage.ready;
    stage.setKeys(Object.keys(poses));
    stage.setDuo(['#000000', '#ffffff']);
    stage.hold(true);
    const canvas = document.querySelector('canvas');
    const sheet = document.createElement('canvas');
    const w = canvas.width, h = canvas.height;
    sheet.width = w * 8; sheet.height = h * 8;
    const ctx = sheet.getContext('2d', { willReadFrequently: true });
    const stops = Object.values(poses);
    for (let n = 0; n < 64; n++) {
      const i = stops.findIndex(stop => stop >= n);
      stage.seek(i ? i - 1 + (n - stops[i - 1]) / (stops[i] - stops[i - 1]) : 0);
      stage.renderOnce();
      const x = (n % 8) * w, y = Math.floor(n / 8) * h;
      ctx.drawImage(canvas, x, y, w, h);
      const frame = ctx.getImageData(x, y, w, h), pixels = frame.data;
      let ink = 0;
      for (let j = 0; j < pixels.length; j += 4) {
        pixels[j + 3] = Math.round(pixels[j] / 17) * 17;
        ink += pixels[j + 3];
        pixels[j] = pixels[j + 1] = pixels[j + 2] = 0;
      }
      if (!ink) throw new Error(`Empty pose ${n}`);
      ctx.putImageData(frame, x, y);
    }
    return sheet.toDataURL('image/webp', 1).split(',')[1];
  });
  const bytes = Buffer.from(data, 'base64');
  await writeFile(new URL('../public/robot-frames.webp', import.meta.url), bytes);
  console.log(`64 poses, ${bytes.length} bytes`);
} finally {
  await browser.close();
  await server.close();
}
