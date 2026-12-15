// Each tool's offline tier (#21), from the registry's `network` and `offline` marks.
// scripts/offline-tiers.mjs keeps `offline` in step with the code's import graph.
import { tools, type ToolMeta } from '@pshetye/tools/registry';
import { t as shell } from '../../design-system/components/text';
import { registry } from './languages';

/** ready: works offline once the site is saved. partly: the same, except one feature needs a
 * one-time download. download: the tool's main job needs a one-time download first. online: it
 * sends requests to an address you enter. */
export type Tier = 'ready' | 'partly' | 'download' | 'online';

export function tier(t: ToolMeta): Tier {
  if (t.network) return 'online';
  if (!t.offline) return 'ready';
  return t.offline.partly ? 'partly' : 'download';
}

/** One sentence for the tool page, in the page's language. */
export function offlineText(t: ToolMeta): string {
  const { offlineNotes } = registry();
  return t.network ? offlineNotes.online : t.offline ? offlineNotes[t.offline.note] : offlineNotes.ready;
}

/** Shown as a mark in tool lists; tools that are simply ready get none. */
export const mark = (t: Tier): string | undefined =>
  t === 'download' ? shell('markDownload') : t === 'online' ? shell('markOnline') : undefined;

export const counts = {
  total: tools.length,
  /** Ready from the first visit (tools with one optional download count here too). */
  ready: tools.filter((t) => ['ready', 'partly'].includes(tier(t))).length,
  download: tools.filter((t) => tier(t) === 'download').length,
  online: tools.filter((t) => tier(t) === 'online').length,
};
