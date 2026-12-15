// The registry's text in other languages (#63). The facts and the English are in
// ../tools/registry.js and ../flows/registry.js; a language has one file, <language>/registry.json,
// in the shape englishTexts() returns. Plain JS, so build scripts and tests can import it.
import { categories, offlineNotes, sharedFaqs, tools } from '../tools/registry.js';
import { flows } from '../flows/registry.js';

/** @typedef {import('./registry').RegistryTexts} RegistryTexts */

const TOOL = /** @type {const} */ (['name', 'summary', 'description', 'keywords', 'howTo', 'about']);
const FLOW = /** @type {const} */ (['name', 'summary', 'description', 'keywords', 'howTo', 'steps']);
const keyOf = new Map(Object.entries(sharedFaqs).map(([k, f]) => [f, k]));

/** @type {(x: any, fields: readonly string[]) => any} */
const take = (x, fields) => ({
  ...Object.fromEntries(fields.filter((f) => x[f]).map((f) => [f, x[f]])),
  // A shared question is named by its key, and translated once under `faq`.
  ...(x.faq && { faq: x.faq.map((/** @type {any} */ f) => keyOf.get(f) ?? f) }),
});

/** Everything there is to translate. @returns {RegistryTexts} */
export const englishTexts = () => ({
  categories: Object.fromEntries(categories.map((c) => [c.id, { name: c.name, blurb: c.blurb }])),
  faq: { ...sharedFaqs },
  offline: { ...offlineNotes },
  tools: Object.fromEntries(tools.map((t) => [t.slug, take(t, TOOL)])),
  flows: Object.fromEntries(flows.map((f) => [f.slug, take(f, FLOW)])),
});

/** The registry with a language's text. What isn't translated stays English. @param {RegistryTexts} texts */
export function localize(texts) {
  /** @type {(x: any, own: any) => any} */
  const merge = (x, own) => {
    const faq = own?.faq ?? x.faq?.map((/** @type {any} */ f) => keyOf.get(f) ?? f);
    return { ...x, ...own, ...(faq && { faq: faq.map((/** @type {any} */ f) => (typeof f === 'string' ? texts.faq?.[f] ?? sharedFaqs[f] : f)) }) };
  };
  return {
    tools: tools.map((t) => merge(t, texts.tools?.[t.slug])),
    categories: categories.map((c) => ({ ...c, ...texts.categories?.[c.id] })),
    flows: flows.map((f) => merge(f, texts.flows?.[f.slug])),
    offlineNotes: { ...offlineNotes, ...texts.offline },
  };
}

/** Does a tool or flow have all its page text? @param {RegistryTexts} texts @param {string} slug */
export function isComplete(texts, slug) {
  const english = tools.find((t) => t.slug === slug) ?? flows.find((f) => f.slug === slug);
  const own = /** @type {any} */ (texts.tools?.[slug] ?? texts.flows?.[slug]);
  if (!english || !own) return false;
  const want = /** @type {any} */ (take(english, tools.some((t) => t.slug === slug) ? TOOL : FLOW));
  return Object.keys(want).every((f) => own[f]?.length)
    && (own.faq ?? []).every((/** @type {any} */ f) => typeof f !== 'string' || texts.faq?.[f]);
}
