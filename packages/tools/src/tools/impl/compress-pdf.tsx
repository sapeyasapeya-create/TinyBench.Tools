import { useState } from 'react';
import Icon from '../../components/Icon';
import { downloadBlob, DropText, Dropzone, SizeResult, tu } from '../../components/ui';
import { baseName, canvasToBlob, loadPdfLib, openPdf, pdfBlob, renderPage } from '../../lib/pdf';
import { Button, Row, Stack } from '../../components/ds';
import { toolsConfig } from '../../config';
import { messages } from '../../i18n';
import en from '../../i18n/en/compress-pdf';

const t = messages('compress-pdf', en);

type Level = 'lossless' | 'balanced' | 'strong' | 'extreme';
const LEVELS: { id: Level; dpi?: number; q?: number }[] = [
  { id: 'lossless' },
  { id: 'balanced', dpi: 150, q: 0.72 },
  { id: 'strong', dpi: 110, q: 0.6 },
  { id: 'extreme', dpi: 72, q: 0.5 },
];

export default function CompressPdf() {
  const [file, setFile] = useState<File | null>(null);
  const [level, setLevel] = useState<Level>('balanced');
  const [gray, setGray] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ blob: Blob; level: Level } | null>(null);

  const pick = (files: File[]) => {
    const f = files.find((x) => x.type === 'application/pdf' || /\.pdf$/i.test(x.name));
    if (f) { setFile(f); setResult(null); setError(''); }
  };

  const run = async () => {
    if (!file) return;
    setError(''); setResult(null);
    const cfg = LEVELS.find((l) => l.id === level)!;
    try {
      const data = await file.arrayBuffer();
      const src = await loadPdfLib(data);
      let bytes: Uint8Array;
      if (!cfg.dpi) {
        setBusy(t('rewriting'));
        src.setProducer(toolsConfig().siteName);
        bytes = await src.save({ useObjectStreams: true });
      } else {
        const { PDFDocument } = await import('pdf-lib');
        const doc = await openPdf(data);
        const out = await PDFDocument.create();
        for (let i = 1; i <= doc.numPages; i++) {
          setBusy(t('compressing', { page: i, total: doc.numPages }));
          const page = await doc.getPage(i);
          const vp = page.getViewport({ scale: 1, rotation: page.rotate });
          const canvas = await renderPage(doc, i, cfg.dpi / 72);
          if (gray) {
            const ctx = canvas.getContext('2d')!;
            ctx.globalCompositeOperation = 'saturation';
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          const jpg = await out.embedJpg(await (await canvasToBlob(canvas, 'image/jpeg', cfg.q)).arrayBuffer());
          out.addPage([vp.width, vp.height]).drawImage(jpg, { x: 0, y: 0, width: vp.width, height: vp.height });
        }
        await doc.close();
        bytes = await out.save({ useObjectStreams: true });
      }
      setResult({ blob: pdfBlob(bytes), level });
    } catch (e) { setError((e as Error).message); }
    setBusy('');
  };

  const saved = result && file ? 1 - result.blob.size / file.size : 0;

  return (
    <Stack>
      <Dropzone sample="pdf" accept="application/pdf,.pdf" multiple={false} onFiles={pick}>
        <DropText file={file} pdf />
      </Dropzone>
      <div className="u-d-grid-cols-repeat-auto-fit-minmax-200px-1fr-gap-0_75rem">
        {LEVELS.map((l) => (
          <button key={l.id} type="button" className={'panel' + (level === l.id ? ' active' : '')} onClick={() => { setLevel(l.id); setResult(null); }}
            style={{ textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit', outline: level === l.id ? '2px solid var(--cat)' : undefined, padding: '0.6rem 0.75rem' }}>
            <b>{t(l.id)}</b>
            <div className="small muted">{t(`${l.id}Note`)}</div>
          </button>
        ))}
      </div>
      {level !== 'lossless' && (
        <>
          <label className="check"><input type="checkbox" checked={gray} onChange={(e) => { setGray(e.target.checked); setResult(null); }} /> {t('grayscale')}</label>
          <p className="muted small">{t('imageNote')}</p>
        </>
      )}
      <Row>
        <Button variant="primary" disabled={!file || !!busy} onClick={run}>{busy || t('compress')}</Button>
      </Row>
      {error && <p className="error">{error}</p>}
      {result && file && (
        <>
          <SizeResult key={result.blob.size + result.level} before={file.size} after={result.blob.size}>
            <Button variant="primary" onClick={() => downloadBlob(result.blob, t('fileName', { name: baseName(file.name) }))}><Icon name="download" size={15} />{tu('download')}</Button>
          </SizeResult>
          {saved <= 0.02 && <p className="muted small">{t(result.level === 'lossless' ? 'alreadyLossless' : 'alreadySmall')}</p>}
        </>
      )}
    </Stack>
  );
}
