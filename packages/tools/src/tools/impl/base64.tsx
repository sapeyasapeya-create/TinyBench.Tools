import { useMemo, useState } from 'react';
import { CopyButton, Segmented } from '../../components/ui';
import { Button, Checkbox, Grid2, Row, Stack } from '../../components/ds';
import { messages } from '../../i18n';
import en from '../../i18n/en/base64';

const t = messages('base64', en);

function encode(s: string, urlSafe: boolean) {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  const b64 = btoa(bin);
  return urlSafe ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64;
}
function decode(s: string) {
  let b64 = s.trim().replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4) b64 += '=';
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export default function Base64() {
  const [mode, setMode] = useState<'enc' | 'dec'>('enc');
  const [urlSafe, setUrlSafe] = useState(false);
  const [input, setInput] = useState('Hello, world! 👋');
  const { out, err } = useMemo(() => {
    try {
      return { out: mode === 'enc' ? encode(input, urlSafe) : decode(input), err: '' };
    } catch {
      return { out: '', err: mode === 'dec' ? t('notBase64') : t('cannotEncode') };
    }
  }, [input, mode, urlSafe]);

  return (
    <Stack>
      <Row>
        <Segmented value={mode} onChange={setMode} options={[{ value: 'enc', label: t('encode') }, { value: 'dec', label: t('decode') }]} />
        {mode === 'enc' && <Checkbox label={t('urlSafe')} checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} />}
        <Button onClick={() => { setInput(out); setMode(mode === 'enc' ? 'dec' : 'enc'); }} disabled={!out}>⇄ {t('swap')}</Button>
        <span className="shrink push"><CopyButton text={out} /></span>
      </Row>
      <Grid2>
        <div><label>{mode === 'enc' ? t('text') : 'Base64'}</label><textarea value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} /></div>
        <div><label>{mode === 'enc' ? 'Base64' : t('text')}</label>{err ? <p className="error output">{err}</p> : <textarea readOnly value={out} />}</div>
      </Grid2>
    </Stack>
  );
}
