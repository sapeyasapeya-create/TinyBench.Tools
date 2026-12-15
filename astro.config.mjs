import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { lastmodMap } from './scripts/lastmod.mjs';
import { LANGUAGES, prefixOf } from '@pshetye/tools/i18n/languages.js';
import { toolsIndex } from './scripts/tools-index.mjs';
import { thirdParty, thirdPartyCollector } from './scripts/third-party.mjs';

const SITE = 'https://tinybench.tools';
const lastmod = lastmodMap(SITE);

// Languages in the sitemap: each page lists its other versions. `pages` fills up in filter(), which
// the sitemap runs on every page before the first serialize().
const pages = new Set();
const prefixes = [...LANGUAGES.map((l) => [l.code, prefixOf(l.code)]), ['en-XA', '/en-xa']];
function versionsOf(url) {
  const path = url.slice(SITE.length);
  const own = prefixes.find(([, p]) => p && path.startsWith(`${p}/`))?.[1] ?? '';
  return prefixes.map(([lang, p]) => ({ lang, url: SITE + p + path.slice(own.length) })).filter((v) => pages.has(v.url));
}

/**
 * Names the library's translations by language (_astro/i18n.es.merge-pdf.x1y2.js), so the offline
 * copy can leave out the languages a visitor doesn't use (scripts/build-sw.mjs).
 */
function chunkName({ facadeModuleId, moduleIds = [] }) {
  const id = facadeModuleId ?? moduleIds.at(-1) ?? '';
  const language = /\/packages\/tools\/src\/i18n\/(?!en\/)([\w-]+)\/[\w-]+\.json/.exec(id)?.[1];
  if (language) return `_astro/i18n.${prefixOf(language).slice(1)}.[name].[hash].js`;
  return /\/src\/i18n\/files\.ts/.test(id) ? '_astro/i18n.all.[name].[hash].js' : '_astro/[name].[hash].js';
}

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  integrations: [react(), thirdParty(), sitemap({
      // Settings is noindex, so it isn't listed either.
      filter: (page) => !page.includes('/og/') && !page.endsWith('/settings/') && !page.endsWith('.xml') && !!pages.add(page),
      // Last-changed dates from git (TOOL-150).
      serialize(item) {
        const d = lastmod.get(item.url);
        const links = versionsOf(item.url);
        return {
          ...item,
          ...(d && { lastmod: d.toISOString() }),
          ...(links.length > 1 && { links: [...links, { lang: 'x-default', url: links[0].url }] }),
        };
      },
    })],
  // @pshetye/tools ships TypeScript source: Vite compiles it like our own code,
  // so its workers, ?url assets and per-tool chunks keep working.
  vite: {
    environments: { client: { build: { rollupOptions: { output: { chunkFileNames: chunkName } } } } },
    optimizeDeps: { exclude: ['@pshetye/tools'] },
    ssr: { noExternal: ['@pshetye/tools'] },
    worker: { format: 'es', plugins: () => [thirdPartyCollector()] },
    // Records the npm packages that reach the browser, for /credits/ (TOOL-160).
    plugins: [thirdPartyCollector(), toolsIndex()],
  },
});
