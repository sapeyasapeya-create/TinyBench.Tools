import { link, categoryPath } from './links';
import { t } from './text';
import { categoryById, toolsIn, type ToolMeta } from '@pshetye/tools';

/** The category-colored band at the top of a tool page. */
export default function ToolBand({ tool, categoryHref }: { tool: ToolMeta; categoryHref?: string }) {
  const cat = categoryById.get(tool.category)!;
  return (
    <section className={`tb-band cat-${tool.category}`}>
      <div className="tb-container tb-band-inner">
        <div>
          <a className="tb-eyebrow" {...(categoryHref ? { href: categoryHref } : link(categoryPath(cat.id)))}>{t('categoryCount', { category: cat.name, n: toolsIn(cat.id).length })}</a>
          <h1 className="tb-display lg">{tool.name}</h1>
        </div>
        <p>{tool.summary}</p>
      </div>
    </section>
  );
}
