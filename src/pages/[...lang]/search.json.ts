// What search looks through, loaded when it opens (design-system/components/CommandPalette.tsx).
import { tools as english } from '@pshetye/tools/registry';
import type { SearchItem } from '../../../design-system/components/search';
import { registry, versions } from '../../lib/languages';

export const getStaticPaths = () => versions('/');

export function GET() {
  const items: SearchItem[] = registry().tools.map(({ slug, name, category, summary, keywords }, i) => ({
    slug, name, category, summary, keywords, ...(name !== english[i].name && { english: english[i].name }),
  }));
  return new Response(JSON.stringify(items));
}
