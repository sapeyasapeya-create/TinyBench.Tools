import { useEffect, useRef, useState } from 'react';
import ModelPanel from './ModelPanel';
import { Button, ErrorText, Field, Fixed, Meter, Note, Panel, Row } from './ds';
import { useModel } from '../lib/ai-runtime';
import { OcrEngine, defaultOcrLanguage, ocrLanguageName, ocrLanguages, toLines, toText } from '../lib/ocr';
import { openPdf } from '../lib/pdf';
import { readPage } from '../lib/searchable-pdf';
import { messages } from '../i18n';
import en from '../i18n/en/ocr';

const t = messages('ocr', en);

/**
 * PDF to Text's fallback for scanned pages (TOOL-109): reads the pages that have no text with
 * OCR, on the device, and hands back each page's text.
 */
export default function OcrFallback({ data, pages, onText }: { data: ArrayBuffer; pages: number[]; onText: (page: number, text: string) => void }) {
  const languages = ocrLanguages();
  const [lang, setLang] = useState(defaultOcrLanguage);
  const model = useModel(`ocr-${lang}-v1`);
  const [busy, setBusy] = useState('');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const engine = useRef<OcrEngine | null>(null);
  useEffect(() => () => engine.current?.destroy(), []);

  const run = async () => {
    setError('');
    try {
      setBusy(t('starting'));
      if (engine.current?.language !== lang) { engine.current?.destroy(); engine.current = null; engine.current = await OcrEngine.open(lang); }
      const src = await openPdf(data);
      try {
        for (const [i, n] of pages.entries()) {
          setBusy(t('reading', { page: n, done: i + 1, total: pages.length }));
          const { words } = await readPage(src, n, engine.current, (p) => setProgress((i + p) / pages.length));
          onText(n, toText(toLines(words)).trim());
        }
      } finally { await src.close(); }
    } catch (e) { setError((e as Error).message); }
    setBusy(''); setProgress(0);
  };

  return (
    <Panel className="stack" data-testid="ocr-fallback">
      <Note>
        {pages.length === 1 ? t('onePage', { page: pages[0] }) : t('manyPages', { n: pages.length })}
      </Note>
      <Row>
        <Fixed width={260}>
          <Field label={t('language')} htmlFor="ptt-ocr-lang">
            <select id="ptt-ocr-lang" value={lang} disabled={!!busy} onChange={(e) => setLang(e.target.value)}>
              {languages.map((l) => <option key={l.code} value={l.code}>{ocrLanguageName(l.code)}</option>)}
            </select>
          </Field>
        </Fixed>
      </Row>
      <ModelPanel model={model} />
      <Row>
        <Button variant="primary" icon="ai" disabled={!!busy || model.status !== 'ready'} onClick={run}>
          {pages.length === 1 ? t('readOne') : t('readMany', { n: pages.length })}
        </Button>
      </Row>
      {busy && (
        <div className="stack">
          <Meter value={progress} label={t('progress')} />
          <Note aria-live="polite">{busy}</Note>
        </div>
      )}
      {error && <ErrorText>{error}</ErrorText>}
    </Panel>
  );
}
