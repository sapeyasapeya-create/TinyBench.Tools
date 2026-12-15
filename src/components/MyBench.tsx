import { useEffect, useState } from 'react';
import { pickTools, type ToolName } from '../../design-system/components/catalog';
import { getFavorites, getRecent, onPersonalChange } from '../../design-system/components/personal';
import { link, toolPath } from '../../design-system/components/links';
import { messages } from '@pshetye/tools/i18n';
import en from '../i18n/en/drop';

const t = messages('drop', en);

/** Home page: your favorites and recently used tools. Renders nothing until there are some. */
export default function MyBench() {
  const [mine, setMine] = useState<{ fav: ToolName[]; recent: ToolName[] } | null>(null);
  useEffect(() => {
    const load = () => { const fav = pickTools(getFavorites()); setMine({ fav, recent: pickTools(getRecent()).filter((x) => !fav.some((f) => f.slug === x.slug)).slice(0, 6) }); };
    load();
    return onPersonalChange(load);
  }, []);
  if (!mine || (!mine.fav.length && !mine.recent.length)) return null;
  const row = (label: string, items: ToolName[]) => items.length > 0 && (
    <div className="tb-bench-row">
      <h3 className="tb-eyebrow">{label}</h3>
      <div className="tb-drop-list">
        {items.map((x) => <a key={x.slug} className={`tb-drop-tool cat-${x.category}`} {...link(toolPath(x.slug))}><span className="tb-swatch" aria-hidden="true" />{x.name}</a>)}
      </div>
    </div>
  );
  return (
    <section className="tb-container tb-section tb-bench" aria-label={t('yourTools')}>
      {row(t('favorites'), mine.fav)}
      {row(t('recent'), mine.recent)}
    </section>
  );
}
