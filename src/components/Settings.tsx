import { useEffect, useRef, useState } from 'react';
import '../lib/tools-config';
import { allTools, pickTools, type ToolName } from '../../design-system/components/catalog';
import { Segmented, downloadBlob, formatBytes } from '@pshetye/tools/components/ui';
import {
  SCHEME, getFavorites, getRecent, clearFavorites, clearRecent, rememberRecent, setRememberRecent,
  toolKeys, bytesOf, removeKeys, siteKeys, exportData, importData, onPersonalChange,
} from '../../design-system/components/personal';
import { link, toolPath } from '../../design-system/components/links';
import { messages } from '@pshetye/tools/i18n';
import en from '../i18n/en/settings';
import { clearKeptFiles } from '@pshetye/tools/lib/handoff';
import { eraseChats } from '@pshetye/tools/lib/ai-chat';
import { listSavedModels, deleteModel, clearModels, onModelsChange, modelSource, modelSpec, type SavedModel } from '@pshetye/tools/lib/ai-models';
import { modelName } from '@pshetye/tools/lib/model-name';

const t = messages('settings', en);
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const bold = { b: (c: string) => <b>{c}</b> };

type SchemeChoice = 'light' | 'dark' | 'system';
interface Offline { have: number; total: number; bytes: number }

/** Asks the service worker how much of the site is saved for offline use. null = no worker yet. */
async function offlineStatus(): Promise<Offline | null> {
  const sw = (await navigator.serviceWorker?.getRegistration())?.active;
  if (!sw) return null;
  return new Promise((resolve) => {
    const timer = setTimeout(() => { navigator.serviceWorker.removeEventListener('message', on); resolve(null); }, 4000);
    const on = (e: MessageEvent) => {
      if (e.data?.type !== 'tb:offline') return;
      clearTimeout(timer);
      navigator.serviceWorker.removeEventListener('message', on);
      resolve({ have: e.data.have, total: e.data.total, bytes: e.data.bytes });
    };
    navigator.serviceWorker.addEventListener('message', on);
    sw.postMessage('status');
  });
}

/** Tool names as links, with commas between them. */
const names = (tools: ToolName[]) => tools.map((x, i) => <span key={x.slug}>{i > 0 && ', '}<a {...link(toolPath(x.slug))}>{x.name}</a></span>);

/** "pa:api:history" → the tool it belongs to, when the key names one. */
function keyLabel(k: string) {
  const id = k.replace(/^pa:|^tb-/, '').split(/[:-]/)[0];
  const tool = allTools().find((x) => x.slug === id || x.slug.startsWith(id + '-') || x.slug.endsWith('-' + id));
  return tool ? `${tool.name} · ${k}` : k;
}

/** `languages`: this page in each language, when the site has more than one. */
export default function Settings({ languages }: { languages?: { code: string; name: string; href: string; current: boolean }[] }) {
  const [, tick] = useState(0);
  const [scheme, setScheme] = useState<SchemeChoice>('system');
  const [offline, setOffline] = useState<Offline | null | 'loading'>('loading');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmErase, setConfirmErase] = useState(false);
  const [models, setModels] = useState<SavedModel[] | null>(null);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const s = localStorage.getItem(SCHEME);
    setScheme(s === 'light' || s === 'dark' ? s : 'system');
    const off = onPersonalChange(() => tick((n) => n + 1));
    offlineStatus().then(setOffline);
    const loadModels = () => { listSavedModels().then(setModels); };
    loadModels();
    const offModels = onModelsChange(loadModels);
    return () => { off(); offModels(); };
  }, []);

  const applyScheme = (c: SchemeChoice) => {
    setScheme(c);
    try { if (c === 'system') localStorage.removeItem(SCHEME); else localStorage.setItem(SCHEME, c); } catch { /* blocked */ }
    document.documentElement.dataset.scheme = c === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : c;
    window.dispatchEvent(new Event('tb:scheme'));
  };

  const favs = pickTools(getFavorites());
  const recent = pickTools(getRecent());
  const saved = toolKeys();
  const remember = rememberRecent();

  const onImport = async (f?: File) => {
    if (!f) return;
    try {
      const n = importData(JSON.parse(await f.text()));
      setMsg({ ok: true, text: t('restored', { n }) });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof SyntaxError ? t('notJson') : (e as Error).message });
    }
    if (file.current) file.current.value = '';
  };

  const eraseAll = async () => {
    removeKeys(siteKeys());
    await eraseChats(); // AI Chat's conversations and keys
    await clearKeptFiles(); // a file dropped on the home page (TOOL-103)
    await clearModels(); // downloaded AI models (TOOL-106)
    if ('caches' in window) for (const k of await caches.keys()) await caches.delete(k);
    setConfirmErase(false);
    setScheme('system');
    applyScheme('system');
    setMsg({ ok: true, text: t('erased') });
    setOffline(null);
  };

  return (
    <div className="tb-settings">
      {languages && (
        <section className="tb-set" aria-labelledby="set-lang">
          <h2 id="set-lang" className="tb-display sm">{t('language')}</h2>
          <ul className="tb-lang-list">
            {languages.map((l) => <li key={l.code}><a className="tb-lang-link" href={l.href} lang={l.code} hrefLang={l.code} data-lang-choice={l.code} aria-current={l.current ? 'true' : undefined}>{l.name}</a></li>)}
          </ul>
        </section>
      )}

      <section className="tb-set" aria-labelledby="set-look">
        <h2 id="set-look" className="tb-display sm">{t('look')}</h2>
        <div><Segmented<SchemeChoice> value={scheme} onChange={applyScheme} options={[{ value: 'light', label: t('light') }, { value: 'dark', label: t('dark') }, { value: 'system', label: t('system') }]} /></div>
      </section>

      <section className="tb-set" aria-labelledby="set-fav">
        <h2 id="set-fav" className="tb-display sm">{t('favorites')}</h2>
        {favs.length ? (
          <>
            <p>{names(favs)}</p>
            <button type="button" className="btn" onClick={clearFavorites}>{t('clearFavorites')}</button>
          </>
        ) : <p className="muted">{t('noFavorites')}</p>}
      </section>

      <section className="tb-set" aria-labelledby="set-recent">
        <h2 id="set-recent" className="tb-display sm">{t('recent')}</h2>
        <label className="check"><input type="checkbox" checked={remember} onChange={(e) => setRememberRecent(e.target.checked)} /> {t('remember')}</label>
        {remember && (recent.length
          ? <><p>{names(recent)}</p><button type="button" className="btn" onClick={clearRecent}>{t('clearRecent')}</button></>
          : <p className="muted">{t('noRecent')}</p>)}
      </section>

      <section className="tb-set" aria-labelledby="set-offline">
        <h2 id="set-offline" className="tb-display sm">{t('offline')}</h2>
        {offline === 'loading' ? <p className="muted">{t('checking')}</p>
          : offline === null ? <p className="muted">{t('offlineNone')}</p>
          : <>
              <p>{offline.have === offline.total
                ? t.rich('offlineAll', bold, { size: formatBytes(offline.bytes) })
                : t.rich('offlineSome', bold, { have: offline.have, total: offline.total, size: formatBytes(offline.bytes) })}</p>
              {offline.have < offline.total && <button type="button" className="btn" onClick={async () => { (await navigator.serviceWorker.getRegistration())?.active?.postMessage('warm'); setTimeout(() => offlineStatus().then(setOffline), 3000); }}>{t('offlineRest')}</button>}
            </>}
      </section>

      <section className="tb-set" aria-labelledby="set-data">
        <h2 id="set-data" className="tb-display sm">{t('data')}</h2>
        {saved.length ? (
          <table className="list">
            <thead><tr><th>{t('what')}</th><th className="num">{t('size')}</th><th><span className="visually-hidden">{t('remove')}</span></th></tr></thead>
            <tbody>
              {saved.map((k) => (
                <tr key={k}><td>{keyLabel(k)}</td><td className="num">{formatBytes(bytesOf([k]))}</td>
                  <td className="num"><button type="button" className="btn ghost" aria-label={t('removeKey', { key: k })} onClick={() => removeKeys([k])}>{t('remove')}</button></td></tr>
              ))}
            </tbody>
          </table>
        ) : <p className="muted">{t('noData')}</p>}
      </section>

      <section className="tb-set" aria-labelledby="set-models">
        <h2 id="set-models" className="tb-display sm">{t('models')}</h2>
        {models === null ? <p className="muted">{t('checking')}</p> : models.length ? (
          <table className="list">
            <thead><tr><th>{t('model')}</th><th className="num">{t('size')}</th><th><span className="visually-hidden">{t('delete')}</span></th></tr></thead>
            <tbody>
              {models.map((m) => (
                <tr key={m.id}><td>{capital(modelName(m))}{(() => {
                  const src = modelSpec(m.id) && modelSource(modelSpec(m.id)!);
                  return src && <><br /><span className="muted small"><a href={src.url} target="_blank" rel="noopener noreferrer">{src.name}</a> · {src.license} · {t('version', { version: src.version })}</span></>;
                })()}</td><td className="num">{formatBytes(m.bytes)}</td>
                  <td className="num"><button type="button" className="btn ghost" aria-label={t('deleteModel', { model: modelName(m) })} onClick={() => deleteModel(m.id)}>{t('delete')}</button></td></tr>
              ))}
            </tbody>
          </table>
        ) : <p className="muted">{t('noModels')}</p>}
      </section>

      <section className="tb-set" aria-labelledby="set-backup">
        <h2 id="set-backup" className="tb-display sm">{t('backup')}</h2>
        <p>{t('backupText')}</p>
        <div className="row">
          <button type="button" className="btn" onClick={() => downloadBlob(new Blob([JSON.stringify(exportData(), null, 2)], { type: 'application/json' }), 'tinybench-backup.json')}>{t('download')}</button>
          <button type="button" className="btn" onClick={() => file.current?.click()}>{t('restore')}</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => onImport(e.target.files?.[0])} />
        </div>
      </section>

      <section className="tb-set" aria-labelledby="set-erase">
        <h2 id="set-erase" className="tb-display sm">{t('erase')}</h2>
        <p>{t('eraseText')}</p>
        {!confirmErase
          ? <button type="button" className="btn" onClick={() => setConfirmErase(true)}>{t('eraseAll')}</button>
          : <div className="row"><button type="button" className="btn tb-solid-danger" onClick={eraseAll}>{t('eraseYes')}</button><button type="button" className="btn ghost" onClick={() => setConfirmErase(false)}>{t('cancel')}</button></div>}
      </section>

      {msg && <p className={msg.ok ? 'ok tb-set-msg' : 'error tb-set-msg'} role="status">{msg.text}</p>}
    </div>
  );
}
