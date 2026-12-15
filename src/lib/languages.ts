// The site's languages, at build time (docs/i18n.md, #62). For Astro files only: this holds every
// translation, and a browser must get only its own page's (#tb-page in Base.astro).
//
// A language is built when it is `live` in the library's languages.js, or named in PUBLIC_TB_LANGS
// (es,fr) while working on it. PUBLIC_TB_TEST_LANG=1 adds the test language (npm run build:langs).
import { configureTools, toolsConfig } from '@pshetye/tools/config';
import { addMessages, type Catalog } from '@pshetye/tools/i18n';
import { LANGUAGES, prefixOf } from '@pshetye/tools/i18n/languages.js';
import { TEST_LANGUAGE, disguise } from '@pshetye/tools/i18n/test-language';
import { liveCategories, tools } from '@pshetye/tools/registry';
import { liveFlows } from '@pshetye/tools/flows';
import { hasPage, setPages, type PageData, type Pages } from '../../design-system/components/page';
import { categoryPath, toolPath } from '../../design-system/components/links';

const english = byId(import.meta.glob<Catalog>('../i18n/en/*.ts', { eager: true, import: 'default' }));
const translated = import.meta.glob<Catalog>('../i18n/*/*.json', { eager: true, import: 'default' });
const toolFiles = Object.keys(import.meta.glob('../../packages/tools/src/i18n/*/*.json'));

function byId(files: Record<string, Catalog>): Record<string, Catalog> {
  return Object.fromEntries(Object.entries(files).map(([f, texts]) => [f.replace(/^.*\/|\.\w+$/g, ''), texts]));
}

const asked = (import.meta.env.PUBLIC_TB_LANGS ?? '').toLowerCase().split(',');
export const languages = LANGUAGES.filter((l) => l.live || asked.includes(l.code.toLowerCase()));
if (import.meta.env.PUBLIC_TB_TEST_LANG === '1') languages.push({ code: TEST_LANGUAGE, name: 'Tést', live: false });
export const translations = languages.filter((l) => l.code !== 'en');

// ---------- Which pages each language has ----------

/** Pages with one message file each. Credits and What's new stay in English. */
const FILES: Record<string, string> = { '/': 'home', '/flows/': 'flows', '/settings/': 'settings', '/privacy/': 'privacy', '/about/': 'about', '/self-host/': 'self-host' };
const flowPath = (slug: string) => `/flows/${slug}/`;
/** Every page that can be translated, by its English path. */
export const englishPages = [
  ...Object.keys(FILES),
  ...liveCategories.map((c) => categoryPath(c.id)),
  ...tools.map((t) => toolPath(t.slug)),
  ...liveFlows.map((f) => flowPath(f.slug)),
];

const texts = new Map<string, Record<string, Catalog>>();
const pagesOf = new Map<string, Pages>();
for (const { code } of translations) {
  const own = code === TEST_LANGUAGE
    ? Object.fromEntries(Object.entries(english).map(([id, c]) => [id, Object.fromEntries(Object.entries(c).map(([k, m]) => [k, disguise(m)]))]))
    : byId(Object.fromEntries(Object.entries(translated).filter(([f]) => f.includes(`/${code}/`))));
  texts.set(code, own);
  for (const [id, c] of Object.entries(own)) addMessages(code, id, c);

  // A tool or flow needs its frame and its own interface in the language.
  const ready = (slug: string) => code === TEST_LANGUAGE || toolFiles.some((f) => f.endsWith(`/i18n/${code}/${slug}.json`));
  const pages: Pages = !own.shell ? [] : Object.keys(FILES).filter((p) => own[FILES[p]]);
  if (pages.length && own.category) pages.push('/category/*');
  if (pages.length && own.tool) {
    pages.push(...(tools.every((t) => ready(t.slug)) ? ['/tools/*'] : tools.filter((t) => ready(t.slug)).map((t) => toolPath(t.slug))));
    pages.push(...liveFlows.filter((f) => ready(f.slug)).map((f) => flowPath(f.slug)));
  }
  setPages(code, pages);
  pagesOf.set(code, pages);
}

/** getStaticPaths entries for one page: one per language that has it. English has no prefix. */
export const versions = <P extends object>(path: string, params: Record<string, string> = {}, props?: P) =>
  languages.filter((l) => hasPage(l.code, path)).map((l) => ({ params: { lang: prefixOf(l.code).slice(1) || undefined, ...params }, props: props ?? {} }));

// ---------- The page being built ----------

/** The language of an address, and the same page's English path. */
export function split(pathname: string): { code: string; path: string } {
  const l = translations.find((x) => pathname.startsWith(`${prefixOf(x.code)}/`));
  return l ? { code: l.code, path: pathname.slice(prefixOf(l.code).length) } : { code: 'en', path: pathname };
}

/** The same page in each language. Where a language doesn't have it, its home page. */
export interface Version { code: string; name: string; href: string; same: boolean }
export const versionsOf = (path: string): Version[] => languages.length < 2 ? [] : languages
  .filter((l) => hasPage(l.code, '/'))
  .map((l) => ({ code: l.code, name: l.name, same: hasPage(l.code, path), href: prefixOf(l.code) + (hasPage(l.code, path) ? path : '/') }));

/** Runs `say` with the text of another language. */
export function inLanguage<T>(code: string, say: () => T): T {
  const { language } = toolsConfig();
  configureTools({ language: code });
  try { return say(); } finally { configureTools({ language }); }
}

/** #tb-page: the messages named in `ids`, for the page's scripts. Nothing on English pages. */
export function pageData(code: string, ids: string[]): string | undefined {
  if (code === 'en') return undefined;
  const own = texts.get(code) ?? {};
  const data: PageData = { language: code, pages: pagesOf.get(code) ?? [], messages: Object.fromEntries(ids.filter((id) => own[id]).map((id) => [id, own[id]])) };
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}
