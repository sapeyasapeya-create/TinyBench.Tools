import type { Category, CategoryId, Faq, ToolMeta } from './types';

export type { Category, CategoryId, Faq, ToolMeta };
export declare const categories: Category[];
/** Questions several tools share, by the key a translation names them with. */
export declare const sharedFaqs: Record<string, Faq>;
/** What tool pages say about working offline, by `offline.note`. */
export declare const offlineNotes: Record<string, string> & { ready: string; online: string };
export declare const tools: ToolMeta[];
export declare const toolBySlug: Map<string, ToolMeta>;
export declare const categoryById: Map<CategoryId, Category>;
export declare const toolsIn: (id: CategoryId) => ToolMeta[];
/** Categories with at least one tool. */
export declare const liveCategories: Category[];
