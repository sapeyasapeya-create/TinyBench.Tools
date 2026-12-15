/**
 * TinyBench URLs, in the page's language (docs/i18n.md). Components default to these, so Astro
 * islands need no function props.
 *
 * English pages have no prefix. A page that isn't translated yet links to the English one, marked
 * with hreflang (site.css shows it as "EN").
 */
import { toolsConfig } from '@pshetye/tools/config';
import { prefixOf } from '@pshetye/tools/i18n/languages.js';
import { hasPage } from './page';

/** Attributes for a link to a page, from its English path (with or without a #part). */
export function link(path: string): { href: string; hrefLang?: string } {
  const { language } = toolsConfig();
  if (language === 'en') return { href: path };
  return hasPage(language, path.split(/[?#]/)[0]) ? { href: prefixOf(language) + path } : { href: path, hrefLang: 'en' };
}
export const toolPath = (slug: string) => `/tools/${slug}/`;
export const categoryPath = (id: string) => `/category/${id}/`;
export const toolHref = (slug: string) => link(toolPath(slug)).href;
export const categoryHref = (id: string) => link(categoryPath(id)).href;
/** Shown in the palette before anything is typed. */
export const POPULAR = ['merge-pdf', 'json-formatter', 'image-compressor', 'password-generator', 'qr-code-generator'];
