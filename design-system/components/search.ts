/** What search finds, and in which order. The list is search.json (src/pages/[...lang]/search.json.ts). */
import type { ToolName } from './catalog';

/** One tool in search.json (src/pages/[...lang]/search.json.ts). */
export interface SearchItem extends ToolName {
  summary: string;
  keywords: string[];
  /** The English name, when the page's language has its own. */
  english?: string;
}

/**
 * Text made simple for search: lower case, without Latin accents, so "contrasena" finds "contraseña",
 * and with one kind of apostrophe, so "d’un" finds "d'un".
 * Only U+0300–U+036F: removing every mark would break Hindi words.
 */
export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC').replace(/’/g, "'").toLowerCase();

/** Rank tools for a query: name starts with it > name contains it (the English name too) > search word > summary. Empty query = popular first. */
export function searchTools(tools: SearchItem[], q: string, popular: string[] = []): SearchItem[] {
  const s = fold(q.trim());
  if (!s) return popular.map((slug) => tools.find((t) => t.slug === slug)).filter((t) => !!t);
  const score = (t: SearchItem) => {
    const n = fold(t.name);
    if (n.startsWith(s)) return 0;
    if (n.includes(s) || (t.english && fold(t.english).includes(s))) return 1;
    if (t.keywords.some((k) => fold(k).startsWith(s))) return 2;
    if (fold(t.summary).includes(s)) return 3;
    return 9;
  };
  return tools.map((t) => [score(t), t] as const).filter(([sc]) => sc < 9).sort((a, b) => a[0] - b[0]).map(([, t]) => t).slice(0, 8);
}
