// The tools, categories and flows as the browser needs them: names only. The registry itself is
// about 45 KB compressed, most of it text for the tool pages. Components read this through
// design-system/components/catalog.ts; search loads its longer list from search.json.
import { categories, tools } from '@pshetye/tools/registry';
import { flows } from '@pshetye/tools/flows';

const ID = 'virtual:tools-index';
const data = {
  tools: tools.map(({ slug, name, category }) => ({ slug, name, category })),
  categories: categories.filter((c) => tools.some((t) => t.category === c.id)).map(({ id, name }) => ({ id, name })),
  flows: flows.map(({ slug, name, status, steps }) => ({ slug, name, status, steps })),
};

export const toolsIndex = () => ({
  name: 'tools-index',
  resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
  load: (id) => (id === `\0${ID}` ? `export default ${JSON.stringify(data)}` : undefined),
});
