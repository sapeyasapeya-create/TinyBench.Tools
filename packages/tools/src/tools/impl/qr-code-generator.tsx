import QRCode from 'qrcode';
import { useEffect, useMemo, useState } from 'react';
import { downloadBlob, Segmented } from '../../components/ui';
import { Button, Grid2, Row, Stack } from '../../components/ds';
import { toolsConfig } from '../../config';
import { messages } from '../../i18n';
import en from '../../i18n/en/qr-code-generator';

const t = messages('qr-code-generator', en);

type Mode = 'text' | 'wifi';
type Level = 'L' | 'M' | 'Q' | 'H';
const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');

export default function QrCodeGenerator() {
  const [mode, setMode] = useState<Mode>('text');
  const [text, setText] = useState(() => toolsConfig().origin);
  const [ssid, setSsid] = useState('');
  const [pass, setPass] = useState('');
  const [enc, setEnc] = useState('WPA');
  const [hidden, setHidden] = useState(false);
  const [fg, setFg] = useState('#000000');
  const [bg, setBg] = useState('#ffffff');
  const [size, setSize] = useState(512);
  const [level, setLevel] = useState<Level>('M');
  const [png, setPng] = useState('');
  const [svg, setSvg] = useState('');
  const [err, setErr] = useState('');

  const payload = useMemo(
    () => (mode === 'text' ? text : ssid ? `WIFI:T:${enc === 'nopass' ? 'nopass' : enc};S:${esc(ssid)};${enc !== 'nopass' ? `P:${esc(pass)};` : ''}${hidden ? 'H:true;' : ''};` : ''),
    [mode, text, ssid, pass, enc, hidden],
  );

  useEffect(() => {
    if (!payload) { setPng(''); setSvg(''); setErr(''); return; }
    let current = true; // a slower, older code must not replace a newer one
    const opts = { errorCorrectionLevel: level, margin: 2, color: { dark: fg, light: bg } };
    Promise.all([QRCode.toDataURL(payload, { ...opts, width: size }), QRCode.toString(payload, { ...opts, type: 'svg' })])
      .then(([p, s]) => { if (current) { setPng(p); setSvg(s); setErr(''); } })
      .catch((e) => { if (current) { setPng(''); setSvg(''); setErr(e.message); } }); // never leave the previous code there to download
    return () => { current = false; };
  }, [payload, fg, bg, size, level]);

  return (
    <Grid2>
      <Stack>
        <Segmented value={mode} onChange={setMode} options={[{ value: 'text', label: t('link') }, { value: 'wifi', label: t('wifi') }]} />
        {mode === 'text' ? (
          <div><label>{t('linkLabel')}</label><textarea className="u-minh-100" value={text} onChange={(e) => setText(e.target.value)} /></div>
        ) : (
          <>
            <div><label>{t('ssid')}</label><input type="text" value={ssid} onChange={(e) => setSsid(e.target.value)} /></div>
            <Row>
              <div><label>{t('security')}</label><select value={enc} onChange={(e) => setEnc(e.target.value)}><option value="WPA">WPA/WPA2/WPA3</option><option value="WEP">WEP</option><option value="nopass">{t('none')}</option></select></div>
              {enc !== 'nopass' && <div><label>{t('password')}</label><input type="text" value={pass} onChange={(e) => setPass(e.target.value)} /></div>}
            </Row>
            <label className="check"><input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} /> {t('hidden')}</label>
          </>
        )}
        <Row>
          <div><label>{t('foreground')}</label><input className="u-w-100pc-h-40" type="color" value={fg} onChange={(e) => setFg(e.target.value)} /></div>
          <div><label>{t('background')}</label><input className="u-w-100pc-h-40" type="color" value={bg} onChange={(e) => setBg(e.target.value)} /></div>
          <div><label>{t('correction')}</label><select value={level} onChange={(e) => setLevel(e.target.value as Level)}><option value="L">{t('low')}</option><option value="M">{t('medium')}</option><option value="Q">{t('quartile')}</option><option value="H">{t('high')}</option></select></div>
        </Row>
        <div><label>{t('size', { pixels: String(size) })}</label><input type="range" min={128} max={2048} step={64} value={size} onChange={(e) => setSize(Number(e.target.value))} /></div>
      </Stack>
      <Stack className="u-items-center">
        {err && <p className="error">{err}</p>}
        {png ? <img className="u-w-100pc-maxw-360-ir-pixelated-r-8-b-1px-solid-color-border" src={png} alt={t('preview')} /> : <div className="panel muted u-w-100pc-ta-center">{t('empty')}</div>}
        <Row className="u-justify-center">
          <Button variant="primary" disabled={!png} onClick={async () => downloadBlob(await (await fetch(png)).blob(), `${t('fileName')}.png`)}>{t('downloadPng')}</Button>
          <Button disabled={!svg} onClick={() => downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${t('fileName')}.svg`)}>{t('downloadSvg')}</Button>
        </Row>
      </Stack>
    </Grid2>
  );
}
