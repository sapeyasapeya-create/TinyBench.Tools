import { flows, liveCategories, toolsIn, type Category } from '@pshetye/tools';
import { categoryHref } from './links';

/**
 * Category blocks sized by tool count: the two biggest categories are 2×2, the rest 1×1,
 * and leftover cells in the last row are filled by widening the next-biggest blocks.
 */
export function bentoLayout(cats: Category[], cols = 4) {
  const sized = cats.map((c) => ({ c, n: toolsIn(c.id).length })).sort((a, b) => b.n - a.n);
  const big = sized.slice(0, 2), rest = sized.slice(2);
  const gap = (cols - (rest.length % cols)) % cols;
  const wide = new Set(rest.slice(0, gap).map((x) => x.c.id));
  return [...big.map((x) => ({ ...x, size: 'w2 h2' })), ...rest.map((x) => ({ ...x, size: wide.has(x.c.id) ? 'w2' : '' }))];
}

/**
 * `flowsHref`: also show the Flows section as one full-width block under the categories,
 * linking there. Live flows are named; planned ones are marked "soon".
 */
export default function Bento({ href = categoryHref, flowsHref = null }: { href?: (category: string) => string; flowsHref?: string | null }) {
  const live = flows.filter((f) => f.status === 'live');
  return (
    <div className="tb-bento">
      {bentoLayout(liveCategories).map(({ c, n, size }) => {
        const names = toolsIn(c.id).map((t) => t.name);
        const shown = size.includes('w2') ? 5 : 3;
        return (
          <a key={c.id} className={`tb-block cat-${c.id} ${size}`} href={href(c.id)}>
            <span className="tb-block-head"><span className="tb-block-name">{c.name}</span><span className="tb-block-count">{n}</span></span>
            <span className="tb-block-list">{names.slice(0, shown).join(', ')}{n > shown ? ` and ${n - shown} more` : ''}</span>
          </a>
        );
      })}
      {flowsHref && live.length > 0 && (
        <a className="tb-block tb-block-flows cat-flows" href={flowsHref} data-testid="bento-flows">
          <span className="tb-block-head">
            <span className="tb-block-name">Flows</span>
            <span className="tb-block-count">{live.length}</span>
          </span>
          <span className="tb-flows-body">
            <span className="tb-block-list">Chain tools and run them on many files at once, on your device.</span>
            <span className="tb-flows-items">
              {flows.map((f) => (
                <span key={f.slug} className="tb-flows-item" data-planned={f.status === 'planned' || undefined}>
                  <b>{f.name}</b>{f.status === 'planned' ? <i> soon</i> : <span className="tb-flows-steps">{f.steps.join(' → ')}</span>}
                </span>
              ))}
            </span>
          </span>
        </a>
      )}
    </div>
  );
}
