import type { Category, Faq, ToolMeta } from '../tools/types';
import type { FlowMeta } from '../flows/registry';

/** A question: its own text, or the key of a shared one. */
type FaqText = Faq | string;
type ToolTexts = Partial<Pick<ToolMeta, 'name' | 'summary' | 'description' | 'keywords' | 'howTo' | 'about'>> & { faq?: FaqText[] };
type FlowTexts = Partial<Pick<FlowMeta, 'name' | 'summary' | 'description' | 'keywords' | 'howTo' | 'steps'>> & { faq?: FaqText[] };

/** <language>/registry.json */
export interface RegistryTexts {
  categories?: Record<string, Partial<Pick<Category, 'name' | 'blurb'>>>;
  /** Shared questions. */
  faq?: Record<string, Faq>;
  offline?: Record<string, string>;
  tools?: Record<string, ToolTexts>;
  flows?: Record<string, FlowTexts>;
}
export interface Localized {
  tools: ToolMeta[];
  categories: Category[];
  flows: FlowMeta[];
  offlineNotes: Record<string, string> & { ready: string; online: string };
}
export declare const englishTexts: () => Required<RegistryTexts>;
export declare const localize: (texts: RegistryTexts) => Localized;
export declare const isComplete: (texts: RegistryTexts, slug: string) => boolean;
