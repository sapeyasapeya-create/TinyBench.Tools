// Site-specific values the tools need. A site calls configureTools() once, before any tool
// renders (e.g. at the top of its tool page script). Everything has a working default, so
// the playground and tests need no setup.

export type HrefTarget = { tool: string } | { page: 'settings' };

export interface ToolsConfig {
  /** Shown inside tools: default TOTP issuer, PDF producer, MCP client name. */
  siteName: string;
  /** The site's own origin, e.g. https://tinybench.tools. Used in hints and sample values. */
  origin: string;
  /**
   * Where the runtime files from `tools-assets` are served, ending in '/'.
   * The tools load `${assetBase}vendor/…` and `${assetBase}qpdf-worker.js`.
   */
  assetBase: string;
  /** The page's language, as in <html lang> (docs/i18n.md). Text without a translation stays English. */
  language: string;
  /** URL of another tool or a site page, for links inside tools. */
  href: (target: HrefTarget) => string;
  /**
   * Whether the site serves the 'site' AI models itself (`${assetBase}models/…`, copied by
   * `tools-assets`). When false (a build without them, like the small self-host image, #57),
   * they download like 'hub' models: from TinyBench's copy on the model-hosting service, then
   * the original, and only after the person asks.
   */
  siteModels: boolean;
}

const defaults: ToolsConfig = {
  siteName: 'TinyBench',
  origin: 'https://tinybench.tools',
  assetBase: '/',
  language: 'en',
  href: (t) => ('tool' in t ? `/tools/${t.tool}/` : `/${t.page}/`),
  siteModels: true,
};

let current: ToolsConfig = { ...defaults };

export function configureTools(partial: Partial<ToolsConfig>): void {
  current = { ...current, ...partial };
}

export const toolsConfig = (): Readonly<ToolsConfig> => current;

/** `${assetBase}${path}` without a doubled slash. */
export const assetUrl = (path: string) => current.assetBase.replace(/\/?$/, '/') + path.replace(/^\//, '');
