import { fileURLToPath } from 'node:url';
import { createServer, defineConfig, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const alias = { '@': fileURLToPath(new URL('./src', import.meta.url)) };

// Fills the <!--slot:name--> markers in the HTML files with the page rendered from src/content.ts, so it reads
// without JavaScript. The language is the file's folder: ar/index.html is Arabic, everything else English.
function staticContent(): Plugin {
  let own: ViteDevServer | undefined; // a build has no dev server, so it brings one up to run the TSX
  return {
    name: 'static-content',
    async transformIndexHtml(html, ctx) {
      if (!html.includes('<!--slot:')) return html;
      const server = ctx.server ?? (own ??= await createServer({ configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true }, resolve: { alias }, plugins: [react()] }));
      const { slots } = (await server.ssrLoadModule('/src/render.tsx')) as typeof import('./src/render');
      const lang = ctx.path.startsWith('/ar/') ? 'ar' : 'en';
      return html.replace(/<!--slot:(\w+)-->/g, (_, k: string) => slots[k](lang));
    },
    async closeBundle() { await own?.close(); own = undefined; },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), staticContent()],
  // A separate studio server must not replace the portfolio's optimized dependencies.
  cacheDir: mode === 'posts' ? 'node_modules/.vite-posts' : 'node_modules/.vite',
  optimizeDeps: { entries: ['index.html', 'brand/templates/index.html', 'dev/gpu/index.html'] },
  resolve: { alias },
  // Only public pages. Brand tools and dev previews stay local.
  build: { target: 'es2022', assetsInlineLimit: 0, rollupOptions: { input: ['index.html', 'ar/index.html', 'about/index.html', '404.html'] } },
}));
