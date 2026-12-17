import { useEffect, useRef, useState } from 'react';
import Icon from '../../components/Icon';
import { downloadBlob, Dropzone, formatBytes, MARKS, Segmented, tu } from '../../components/ui';
import { encodeCanvas, EXT, renameExt, sameType, scaleToCanvas, type OutType } from '../../lib/image';
import { zipFiles } from '../../lib/pdf';
import { Button, Fixed, Panel, Row, Stack } from '../../components/ds';
import { messages } from '../../i18n';
import en from '../../i18n/en/image-resizer';

const t = messages('image-resizer', en);

type Mode = 'percent' | 'width' | 'height' | 'fit' | 'exact';
type Fmt = 'same' | OutType;

interface Item { file: File; w: number; h: number; thumb: string }
interface Out { name: string; blob: Blob; w: number; h: number; from: Item }

function target(it: Item, mode: Mode, pct: number, W: number, H: number, upscale: boolean) {
  let w = it.w, h = it.h;
  if (mode === 'percent') { w = it.w * pct / 100; h = it.h * pct / 100; }
  else if (mode === 'width') { w = W; h = it.h * W / it.w; }
  else if (mode === 'height') { h = H; w = it.w * H / it.h; }
  else if (mode === 'fit') { const k = Math.min(W / it.w, H / it.h); w = it.w * k; h = it.h * k; }
  else { w = W; h = H; }
  if (!upscale && mode !== 'exact' && w > it.w) { w = it.w; h = it.h; }
  return { w: Math.max(1, Math.round(w)), h: Math.max(1, Math.round(h)) };
}

export default function ImageResizer() {
  const [items, setItems] = useState<Item[]>([]);
  const [mode, setMode] = useState<Mode>('width');
  const [pct, setPct] = useState(50);
  const [W, setW] = useState(1200);
  const [H, setH] = useState(1200);
  const [upscale, setUpscale] = useState(false);
  const [fmt, setFmt] = useState<Fmt>('same');
  const [quality, setQuality] = useState(0.9);
  const [outs, setOuts] = useState<Out[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  useEffect(() => setOuts([]), [mode, pct, W, H, upscale, fmt, quality, items]);

  const add = async (files: File[]) => {
    setError('');
    const next: Item[] = [];
    for (const f of files.filter((x) => x.type.startsWith('image/') || /\.(avif|heic|bmp|gif)$/i.test(x.name))) {
      try {
        const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' });
        const thumb = URL.createObjectURL(f);
        urls.current.push(thumb);
        next.push({ file: f, w: bmp.width, h: bmp.height, thumb });
        bmp.close();
      } catch { setError(t('unreadable', { name: f.name })); }
    }
    if (next.length && items.length === 0 && next[0]) { setW(Math.round(next[0].w / 2)); setH(Math.round(next[0].h / 2)); }
    setItems((cur) => [...cur, ...next]);
  };

  const run = async () => {
    setBusy(true); setError('');
    const res: Out[] = [];
    try {
      for (const it of items) {
        const { w, h } = target(it, mode, pct, W, H, upscale);
        const bmp = await createImageBitmap(it.file, { imageOrientation: 'from-image' });
        const canvas = scaleToCanvas(bmp, w, h);
        bmp.close();
        const type = fmt === 'same' ? sameType(it.file) : fmt;
        const blob = await encodeCanvas(canvas, type, quality);
        res.push({ name: renameExt(it.file.name, `${w}x${h}.${EXT[type]}`), blob, w, h, from: it });
      }
      setOuts(res);
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  const downloadAll = async () => {
    if (outs.length === 1) return downloadBlob(outs[0].blob, outs[0].name);
    const files = await Promise.all(outs.map(async (o) => ({ name: o.name, data: new Uint8Array(await o.blob.arrayBuffer()) })));
    downloadBlob(await zipFiles(files), t('zipName'));
  };

  const needW = mode === 'width' || mode === 'fit' || mode === 'exact';
  const needH = mode === 'height' || mode === 'fit' || mode === 'exact';

  return (
    <Stack>
      <Dropzone sample="photo" accept="image/*" onFiles={add}>{items.length ? t.rich('dropMore', MARKS, { n: items.length }) : t.rich('drop', MARKS)}</Dropzone>
      {error && <p className="error">{error}</p>}
      <Panel className="stack">
        <Segmented<Mode> value={mode} onChange={setMode} options={[{ value: 'width', label: t('width') }, { value: 'height', label: t('height') }, { value: 'fit', label: t('fit') }, { value: 'percent', label: t('percent') }, { value: 'exact', label: t('stretch') }]} />
        <Row>
          {mode === 'percent' && <div><label>{t('scale', { percent: pct })}</label><input type="range" min={5} max={200} step={5} value={pct} onChange={(e) => setPct(Number(e.target.value))} /></div>}
          {needW && <Fixed width={130}><label>{t('widthPx')}</label><input type="number" min={1} max={20000} value={W} onChange={(e) => setW(Math.max(1, Number(e.target.value) || 1))} /></Fixed>}
          {needH && <Fixed width={130}><label>{t('heightPx')}</label><input type="number" min={1} max={20000} value={H} onChange={(e) => setH(Math.max(1, Number(e.target.value) || 1))} /></Fixed>}
          <Fixed><label>{t('format')}</label>
            <Segmented<Fmt> value={fmt} onChange={setFmt} options={[{ value: 'same', label: tu('same') }, { value: 'image/jpeg', label: 'JPEG' }, { value: 'image/png', label: 'PNG' }, { value: 'image/webp', label: 'WebP' }]} />
          </Fixed>
          {fmt !== 'image/png' && <div className="u-maxw-200"><label>{tu('quality', { percent: Math.round(quality * 100) })}</label><input type="range" min={0.4} max={1} step={0.02} value={quality} onChange={(e) => setQuality(Number(e.target.value))} /></div>}
        </Row>
        {mode !== 'exact' && <label className="check"><input type="checkbox" checked={upscale} onChange={(e) => setUpscale(e.target.checked)} /> {t('enlarge')}</label>}
      </Panel>
      {items.length > 0 && (
        <Panel className="u-ox-auto">
          <table className="list"><tbody>
            {items.map((it, i) => {
              const size = target(it, mode, pct, W, H, upscale);
              const o = outs.find((x) => x.from === it);
              return (
                <tr key={i}>
                  <td className="u-w-56"><img className="u-w-44-h-44-fit-cover-r-6" src={it.thumb} alt="" /></td>
                  <td className="break">{it.file.name}<div className="muted small">{formatBytes(it.file.size)}</div></td>
                  <td className="mono small">{it.w}×{it.h} → <b>{size.w}×{size.h}</b>{o && <div className="muted">{formatBytes(o.blob.size)}</div>}</td>
                  <td className="u-w-110-ta-right">
                    {o ? <Button onClick={() => downloadBlob(o.blob, o.name)}><Icon name="download" size={14} />{t('save')}</Button>
                      : <Button variant="ghost" onClick={() => setItems(items.filter((x) => x !== it))} aria-label={tu('removeItem', { item: it.file.name })}>✕</Button>}
                  </td>
                </tr>
              );
            })}
          </tbody></table>
          <Row spaced>
            <Button variant="primary" disabled={busy} onClick={run}>{busy ? t('resizing') : t('resize', { n: items.length })}</Button>
            {outs.length > 0 && <Button onClick={downloadAll}><Icon name="download" size={15} />{outs.length > 1 ? t('downloadZip') : tu('download')}</Button>}
            <Button variant="ghost" onClick={() => setItems([])}>{tu('clear')}</Button>
          </Row>
        </Panel>
      )}
    </Stack>
  );
}
