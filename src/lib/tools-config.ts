// Site values the library's tools show or link to. Imported (for its side effect) by every
// island that renders tools or reads the model catalog, so it runs before any of them.
import { configureTools } from '@pshetye/tools/config';
import { link, toolHref } from '../../design-system/components/links';
import { SITE_MODELS } from './build';

configureTools({
  siteName: 'TinyBench.Tools',
  origin: 'https://tinybench.tools',
  href: (t) => ('tool' in t ? toolHref(t.tool) : link('/settings/').href),
  siteModels: SITE_MODELS,
});
