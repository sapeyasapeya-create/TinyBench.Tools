/**
 * Names of tools, categories and flows, in the page's language. For components that run in the
 * browser: the registry itself is several times larger (scripts/tools-index.mjs).
 */
import index from 'virtual:tools-index';
import { toolsConfig } from '@pshetye/tools/config';
import type { CategoryId } from '@pshetye/tools/registry';
import { namesIn } from './page';

export interface ToolName { slug: string; name: string; category: CategoryId }

const own = () => namesIn(toolsConfig().language);
const named = (t: ToolName): ToolName => { const name = own()?.tools[t.slug]; return name ? { ...t, name } : t; };

export const allTools = (): ToolName[] => index.tools.map(named);
export const toolsIn = (id: string): ToolName[] => index.tools.filter((t) => t.category === id).map(named);
/** The tools with these slugs, in this order; unknown ones are left out. */
export const pickTools = (slugs: string[]): ToolName[] => slugs.map((s) => index.tools.find((t) => t.slug === s)).filter((t) => !!t).map(named);
export const categories = () => index.categories.map((c) => ({ id: c.id, name: categoryName(c.id) }));
export const categoryName = (id: string): string => own()?.categories[id] ?? index.categories.find((c) => c.id === id)!.name;
export const flows = () => index.flows.map((f) => ({ ...f, ...own()?.flows[f.slug] }));
export const liveFlows = () => flows().filter((f) => f.status === 'live');
