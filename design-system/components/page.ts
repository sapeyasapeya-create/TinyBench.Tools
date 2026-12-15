/**
 * The page's language in the browser, and which pages that language has (docs/i18n.md). A page in
 * another language carries its data in #tb-page (src/layouts/Base.astro), in <head>, so it is here
 * before any component draws and nothing flashes in English. English pages have no #tb-page.
 */
import { configureTools } from '@pshetye/tools/config';
import { addMessages, type Catalog } from '@pshetye/tools/i18n';

/** English paths a language has: /tools/merge-pdf/, or /tools/* for everything under it. */
export type Pages = string[];

/** Translated names, by slug or id. Missing ones stay English. */
export interface Names { tools: Record<string, string>; categories: Record<string, string>; flows: Record<string, { name?: string; steps?: string[] }> }

/** What #tb-page holds: the messages are those the page's scripts need. */
export interface PageData { language: string; pages: Pages; names: Names; messages: Record<string, Catalog> }

const names = new Map<string, Names>();
export const setNames = (language: string, n: Names) => names.set(language, n);
export const namesIn = (language: string) => names.get(language);

const pagesOf = new Map<string, Pages>();
export const setPages = (language: string, pages: Pages) => pagesOf.set(language, pages);

/** Is there a page at this English path in the language? */
export function hasPage(language: string, path: string): boolean {
  if (language === 'en') return true;
  return !!pagesOf.get(language)?.some((p) => (p.endsWith('*') ? path.startsWith(p.slice(0, -1)) : p === path));
}

if (typeof document !== 'undefined') {
  const data = document.getElementById('tb-page')?.textContent;
  if (data) {
    const page = JSON.parse(data) as PageData;
    configureTools({ language: page.language });
    setPages(page.language, page.pages);
    setNames(page.language, page.names);
    for (const [id, texts] of Object.entries(page.messages)) addMessages(page.language, id, texts);
  }
}
