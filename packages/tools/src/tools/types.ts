// Types for the tool registry (registry.js). Kept in TypeScript; the data is plain JS so
// Node can import it from node_modules (sites' build scripts and tests do).

import type { IconName } from '../lib/icons';

export type CategoryId = 'pdf' | 'developer' | 'text' | 'design' | 'images' | 'utilities' | 'security' | 'media' | 'ai';

export interface Category {
  id: CategoryId;
  name: string;
  blurb: string;
  icon: IconName;
}

export interface Faq {
  q: string;
  a: string;
}

export interface ToolMeta {
  slug: string;
  name: string;
  icon: IconName;
  category: CategoryId;
  /** One line, shown on cards and in search. */
  summary: string;
  /** Longer description for the tool page and meta description. */
  description: string;
  keywords: string[];
  howTo: string[];
  faq?: Faq[];
  /** Longer text for the tool page, one string per paragraph, shown under the tool (#22). */
  about?: string[];
  /** Sends requests to an address the user enters (API Tester, AI Chat, MCP Server Tester). Listed on the site's Privacy page. */
  network?: true;
  /** Runs on the device, but can send text to the AI provider the user set up, if they choose that. */
  provider?: true;
  /**
   * Works offline only after a one-time download (#21), of an AI model or an engine: `note` is the
   * sentence for the tool page (offlineNotes in registry.js), and `partly` means only one feature
   * needs it (the rest of the tool works offline from the start). Kept in step with the import graph by scripts/offline-tiers.mjs.
   */
  offline?: { note: string; partly?: true };
}
