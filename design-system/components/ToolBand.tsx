import { link, categoryPath } from './links';
import { t } from './text';
import type { ToolMeta } from '@pshetye/tools/registry';
import { categoryName, toolsIn } from './catalog';

/** The category-colored band at the top of a tool page. */
export default function ToolBand({ tool, categoryHref }: { tool: ToolMeta; categoryHref?: string }) {
  return (
    <section className={`tb-band cat-${tool.category}`}>
      <div className="tb-container tb-band-inner">
        <div>
          <a className="tb-eyebrow" {...(categoryHref ? { href: categoryHref } : link(categoryPath(tool.category)))}>{t('categoryCount', { category: categoryName(tool.category), n: toolsIn(tool.category).length })}</a>
          <h1 className="tb-display lg">{tool.name}</h1>
        </div>
        <p>{tool.summary}</p>
      </div>
    </section>
  );
}
