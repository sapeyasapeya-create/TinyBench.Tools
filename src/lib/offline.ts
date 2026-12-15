// Each tool's offline tier (#21), from the registry's `network` and `offline` marks.
// scripts/offline-tiers.mjs keeps `offline` in step with the code's import graph.
import { tools, type ToolMeta } from '@pshetye/tools/registry';
import { messages } from '@pshetye/tools/i18n';
import { t as shell } from '../../design-system/components/text';
import en from '../i18n/en/tool';

/** ready: works offline once the site is saved. partly: the same, except one feature needs a
 * one-time download. download: the tool's main job needs a one-time download first. online: it
 * sends requests to an address you enter. */
export type Tier = 'ready' | 'partly' | 'download' | 'online';

export function tier(t: ToolMeta): Tier {
  if (t.network) return 'online';
  if (!t.offline) return 'ready';
  return t.offline.for ? 'partly' : 'download';
}

const tool = messages('tool', en);
/** One sentence for the tool page. */
export function offlineText(t: ToolMeta): string {
  switch (tier(t)) {
    case 'online': return tool('offlineOnline');
    case 'download': return tool('offlineDownload', { needs: t.offline!.needs });
    case 'partly': return tool('offlinePartly', { feature: t.offline!.for!, needs: t.offline!.needs });
    default: return tool('offlineReady');
  }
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
