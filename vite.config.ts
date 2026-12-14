import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'path';
import {pathToFileURL} from 'node:url';
import {build, defineConfig, type Plugin} from 'vite';
import {VALID_PATHS, PAGE_TITLES, PAGE_DESCRIPTIONS, canonicalUrl, type PagePath} from './src/utils/routes';

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const SSR_OUT_DIR = path.resolve(__dirname, 'node_modules/.prerender');

/** Builds src/entry-server.tsx for Node and returns its render(path) function. */
async function loadPrerender(): Promise<(path: PagePath) => string> {
  await build({
    configFile: path.resolve(__dirname, 'vite.config.ts'),
    logLevel: 'warn',
    build: {ssr: 'src/entry-server.tsx', outDir: SSR_OUT_DIR, emptyOutDir: true},
  });
  const mod = await import(pathToFileURL(path.join(SSR_OUT_DIR, 'entry-server.js')).href);
  return mod.render;
}

/**
 * Writes dist/<page>.html for every route, each with the page's content already rendered
 * (prerendered with React on the server) and its own title, description, canonical and
 * social tags, so search engines see the text and metadata without running JS.
 * GitHub Pages serves /gallery from gallery.html (no trailing-slash redirect).
 */
function perPageHtml(): Plugin {
  return {
    name: 'per-page-html',
    // Client build only: the nested SSR build in loadPrerender must not run this again.
    apply: (config, env) => env.command === 'build' && !config.build?.ssr,
    async closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
      const render = await loadPrerender();
      for (const route of VALID_PATHS) {
        const page = route as PagePath;
        const title = escapeHtml(PAGE_TITLES[page]);
        const description = escapeHtml(PAGE_DESCRIPTIONS[page]);
        const url = canonicalUrl(page);
        const html = template
          .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
          .replace(/(<meta name="description" content=")[^"]*(")/, `$1${description}$2`)
          .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
          .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
          .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${title}$2`)
          .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${description}$2`)
          .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${title}$2`)
          .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${description}$2`)
          .replace('<div id="root"></div>', () => `<div id="root">${render(page)}</div>`);
        // gallery.html, not gallery/index.html: served at /gallery without a trailing-slash redirect.
        const outFile = page === '/' ? path.join(distDir, 'index.html') : path.join(distDir, `${page.slice(1)}.html`);
        fs.writeFileSync(outFile, html);
      }

      // Pages that load the app but must stay out of search results:
      // /admin (admin portal) and 404.html (served by GitHub Pages for unknown URLs).
      const noindex = template
        .replace(/<link rel="canonical" href="[^"]*" \/?>\s*/, '')
        .replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n    <meta name="robots" content="noindex" />');
      fs.writeFileSync(path.join(distDir, 'admin.html'), noindex.replace(/<title>[^<]*<\/title>/, '<title>Admin | Crystal Refinishing</title>'));
      fs.writeFileSync(path.join(distDir, '404.html'), noindex.replace(/<title>[^<]*<\/title>/, '<title>Page Not Found | Crystal Refinishing</title>'));
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), perPageHtml()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
