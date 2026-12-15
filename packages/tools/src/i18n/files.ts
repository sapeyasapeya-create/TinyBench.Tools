// Every translation file of every language, as functions that load one. On its own because the list
// is long (107 tools in each language) and English pages never need it: load.ts fetches it.
import type { Catalog } from './index';

export const files = import.meta.glob<Catalog>(['./*/*.json', '!./*/registry.json', '!./*/status.json'], { import: 'default' });
