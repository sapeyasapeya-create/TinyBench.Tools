// Sample files for "Try with a sample" (#95), drawn on the device when someone presses the button:
// nothing to download, so it works offline too. The content is made up and stays in English, like
// the sample text in other tools.
import type { PDFFont, PDFPage } from 'pdf-lib';

const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: 'application/pdf' });

/**
 * 'pdfs' is two documents and 'photos' three pictures, for tools that combine files. 'exif-photo'
 * carries a made-up camera and location, 'compare' is a photo before and after an edit, 'scan' is a
 * PDF that is only a picture of text, 'locked-pdf' opens with the password SAMPLE_PASSWORD.
 */
export type Sample = 'pdf' | 'pdfs' | 'photo' | 'photos' | 'exif-photo' | 'compare' | 'logo' | 'scan' | 'locked-pdf' | 'heic' | 'video' | 'speech' | 'noisy-speech' | 'text-photo' | 'small-photo' | 'grainy-photo' | 'cabin-photo' | 'portrait' | 'group';

/** The password of the 'locked-pdf' sample. */
export const SAMPLE_PASSWORD = 'sample';

const SCENES = [
  { sky: ['#4a90d9', '#cfe6f7'], sun: '#fff6d8', hills: ['#7d9bb5', '#56788c', '#3f6650', '#2c4a35'], at: 0.72 },
  { sky: ['#4b2e63', '#f6a15b'], sun: '#ffe3a3', hills: ['#8a5670', '#643f5c', '#432c47', '#241a2c'], at: 0.35 },
  { sky: ['#2b7f86', '#e8f3d6'], sun: '#ffffff', hills: ['#7fb3a5', '#4f8f80', '#2f6d5e', '#1d4a41'], at: 0.55 },
] as const;

/** A landscape with film grain, so it has as much detail to compress as a camera photo. */
async function photo(n: number, w = 2400, h = 1600, edit?: (ctx: CanvasRenderingContext2D) => void): Promise<Blob> {
  const s = SCENES[n % SCENES.length];
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.75);
  sky.addColorStop(0, s.sky[0]); sky.addColorStop(1, s.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = s.sun;
  ctx.beginPath(); ctx.arc(w * s.at, h * 0.3, h * 0.07, 0, Math.PI * 2); ctx.fill();
  s.hills.forEach((color, i) => {
    const base = h * (0.5 + i * 0.12), tall = h * (0.12 - i * 0.015), phase = n * 1.7 + i * 2.3;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) {
      const t = (x / w) * Math.PI * 2;
      ctx.lineTo(x, base - tall * (0.55 * Math.sin(t * (1 + i * 0.4) + phase) + 0.3 * Math.sin(t * 2.7 + phase * 2) + 0.08 * Math.sin(t * 13 + phase)));
    }
    ctx.lineTo(w, h); ctx.fill();
  });
  edit?.(ctx);
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  let r = 12345 + n;
  for (let i = 0; i < d.length; i += 4) {
    r = (Math.imul(r, 1664525) + 1013904223) | 0;
    const grain = ((r >>> 24) - 128) / 14;
    d[i] += grain; d[i + 1] += grain; d[i + 2] += grain;
  }
  ctx.putImageData(img, 0, 0);
  return toBlob(canvas, 'image/jpeg', 0.95);
}

const toBlob = (canvas: HTMLCanvasElement, type: string, q?: number) =>
  new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail()), type, q));

/** The "after" picture for Image Compare: warmer light and a cabin on the hill. */
function cabin(ctx: CanvasRenderingContext2D) {
  const { width: w, height: h } = ctx.canvas;
  ctx.fillStyle = 'rgba(255, 170, 60, 0.12)'; ctx.fillRect(0, 0, w, h);
  const x = w * 0.68, y = h * 0.6, s = h * 0.07;
  ctx.fillStyle = '#6b3b26'; ctx.fillRect(x, y, s * 1.6, s);
  ctx.fillStyle = '#3a1f14';
  ctx.beginPath(); ctx.moveTo(x - s * 0.2, y); ctx.lineTo(x + s * 0.8, y - s * 0.75); ctx.lineTo(x + s * 1.8, y); ctx.fill();
  ctx.fillStyle = '#ffd77a'; ctx.fillRect(x + s * 0.25, y + s * 0.3, s * 0.35, s * 0.35);
}

/**
 * Adds an EXIF block to a JPEG: a made-up camera, a date and a location (the summit of a mountain,
 * not anyone's home), so the metadata tool has something to show and remove.
 */
function withExif(jpg: Uint8Array): Uint8Array {
  const buf = new Uint8Array(360), v = new DataView(buf.buffer);
  let p = 0;
  const w16 = (x: number) => { v.setUint16(p, x); p += 2; };
  const w32 = (x: number) => { v.setUint32(p, x >>> 0); p += 4; };
  const text = (s: string, at: number) => { for (let i = 0; i < s.length; i++) buf[at + i] = s.charCodeAt(i); };
  const ent = (tag: number, type: number, count: number, val: number) => {
    w16(tag); w16(type); w32(count);
    if (type === 3) { w16(val); w16(0); } else w32(val);
  };
  text('MM', 0); p = 2; w16(42); w32(8);
  const make = 'Sample Camera\0', model = 'Model 1\0';
  let d = 8 + 2 + 4 * 12 + 4;
  p = 8; w16(4);
  ent(0x010f, 2, make.length, d); text(make, d); d += make.length;
  ent(0x0110, 2, model.length, d); text(model, d);
  ent(0x8769, 4, 1, 120);
  ent(0x8825, 4, 1, 200);
  w32(0);
  const taken = '2026:07:04 12:34:56\0';
  p = 120; w16(1); ent(0x9003, 2, taken.length, 150); w32(0); text(taken, 150);
  p = 200; w16(4);
  ent(1, 2, 2, 0x4e000000); // N
  ent(2, 5, 3, 300);
  ent(3, 2, 2, 0x57000000); // W
  ent(4, 5, 3, 330);
  w32(0);
  const rat = (at: number, vals: [number, number][]) => vals.forEach(([a, b], i) => { v.setUint32(at + i * 8, a); v.setUint32(at + i * 8 + 4, b); });
  rat(300, [[46, 1], [51, 1], [1044, 100]]);
  rat(330, [[121, 1], [45, 1], [3744, 100]]);
  const head = new Uint8Array([0xff, 0xe1, 0, 0, 0x45, 0x78, 0x69, 0x66, 0, 0]);
  new DataView(head.buffer).setUint16(2, head.length - 2 + buf.length);
  const out = new Uint8Array(jpg.length + head.length + buf.length);
  out.set(jpg.subarray(0, 2)); out.set(head, 2); out.set(buf, 2 + head.length); out.set(jpg.subarray(2), 2 + head.length + buf.length);
  return out;
}

/** A simple square logo for the Favicon Generator: a sun over a mountain. */
async function logo(): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#2f6d5e';
  ctx.beginPath(); ctx.roundRect(0, 0, 512, 512, 112); ctx.fill();
  ctx.fillStyle = '#ffd77a';
  ctx.beginPath(); ctx.arc(330, 190, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(70, 420); ctx.lineTo(220, 200); ctx.lineTo(300, 310); ctx.lineTo(350, 250); ctx.lineTo(450, 420); ctx.fill();
  return toBlob(canvas, 'image/png');
}

/** A page of text as a photo, slightly crooked and grainy, the way a scanner makes it. */
async function scannedPage(w = 1240, h = 1754): Promise<Blob> { // A4 at 150 dpi
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f4f1ea'; ctx.fillRect(0, 0, w, h);
  ctx.translate(w / 2, h / 2); ctx.rotate(-0.006); ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = '#222';
  ctx.font = 'bold 54px Helvetica, Arial, sans-serif';
  ctx.fillText('Trail report', 150, 220);
  ctx.font = '30px Helvetica, Arial, sans-serif';
  const lines = [
    'This is a sample scan, made on your device so you can try',
    'the tool without a file of your own. It is only a picture of',
    'a page: you cannot select or search its text yet.',
    '',
    'The north trail reopened in spring after repairs to the',
    'bridge. The path is dry, the signs are new, and the view',
    'from the ridge is worth the climb.',
    '',
    'June was the busiest month, with 390 visitors.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 150, 330 + i * 52));
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  let r = 777;
  for (let i = 0; i < d.length; i += 4) {
    r = (Math.imul(r, 1664525) + 1013904223) | 0;
    const g = ((r >>> 24) - 128) / 20;
    d[i] += g; d[i + 1] += g; d[i + 2] += g;
  }
  ctx.putImageData(img, 0, 0);
  return toBlob(canvas, 'image/jpeg', 0.8);
}

async function scan(): Promise<Blob> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  doc.setTitle('Scanned page (sample)');
  const jpg = await doc.embedJpg(await (await scannedPage()).arrayBuffer());
  doc.addPage(A4).drawImage(jpg, { x: 0, y: 0, width: A4[0], height: A4[1] });
  return pdfBlob(await doc.save({ useObjectStreams: false }));
}

const A4: [number, number] = [595, 842];

/** Draws lines of text down the page, wrapping at the right margin. Returns where it stopped. */
function write(page: PDFPage, font: PDFFont, text: string, y: number, size = 12): number {
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of [...para.split(' '), '']) {
      const next = line ? `${line} ${word}` : word;
      if (word && font.widthOfTextAtSize(next, size) <= A4[0] - 144) { line = next; continue; }
      page.drawText(line, { x: 72, y, size, font });
      y -= size * 1.5;
      line = word;
    }
    y -= size * 0.6;
  }
  return y;
}

async function report(): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  doc.setTitle('Trail report (sample)');
  const font = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = (title: string) => {
    const p = doc.addPage(A4);
    p.drawText(title, { x: 72, y: 750, size: 24, font: bold });
    p.drawText(`Sample document, page ${doc.getPageCount()} of 3`, { x: 72, y: 40, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
    return p;
  };
  const one = page('Trail report');
  const jpg = await doc.embedJpg(await (await photo(0, 1500, 1000)).arrayBuffer());
  one.drawImage(jpg, { x: 72, y: 425, width: 451, height: 301 });
  write(one, font, 'This is a sample document, made on your device so you can try the tool without looking for a file of your own.\nThe north trail reopened in spring after repairs to the bridge. The path is dry, the signs are new, and the view from the ridge is worth the climb.', 390);
  const two = page('Visitors by month');
  [['March', 120], ['April', 210], ['May', 340], ['June', 390], ['July', 310]].forEach(([name, n], i) => {
    two.drawText(String(name), { x: 72, y: 690 - i * 34, size: 12, font });
    two.drawRectangle({ x: 130, y: 684 - i * 34, width: Number(n) * 0.85, height: 20, color: rgb(0.2, 0.47, 0.38) });
    two.drawText(String(n), { x: 140 + Number(n) * 0.85, y: 690 - i * 34, size: 12, font });
  });
  write(two, font, 'June was the busiest month, with 390 visitors. Most people came at the weekend and stayed for about two hours.', 500);
  write(page('Next steps'), font, '1. Add a second bench at the lookout.\n2. Repaint the trail markers before autumn.\n3. Count visitors again next year.', 700);
  return pdfBlob(await doc.save({ useObjectStreams: false }));
}

async function invoice(): Promise<Blob> {
  const { PDFDocument, StandardFonts } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  doc.setTitle('Invoice (sample)');
  const font = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const p = doc.addPage(A4);
  p.drawText('Invoice', { x: 72, y: 750, size: 24, font: bold });
  write(p, font, 'Sample document, not a real invoice.\nNumber: 1001\nFor: Trail repairs', 710);
  [['Wooden signs', '4', '120.00'], ['Bridge planks', '20', '360.00'], ['Paint', '2', '45.00'], ['Total', '', '525.00']].forEach((row, i, all) => {
    row.forEach((cell, k) => p.drawText(cell, { x: [72, 330, 440][k], y: 590 - i * 26, size: 12, font: i === all.length - 1 ? bold : font }));
  });
  return pdfBlob(await doc.save({ useObjectStreams: false }));
}

const VIDEO = { w: 1280, h: 720, fps: 30, seconds: 8, rate: 48000 };

/** A soft chord that changes every two seconds, with a chirp when the bird flies past. */
function soundtrack(): Float32Array[] {
  const { rate, seconds } = VIDEO, n = rate * seconds;
  const left = new Float32Array(n), right = new Float32Array(n);
  const chords = [[220, 277.18, 329.63], [196, 246.94, 293.66], [174.61, 220, 261.63], [196, 246.94, 329.63]];
  for (let i = 0; i < n; i++) {
    const t = i / rate, bar = Math.floor(t / 2), into = t - bar * 2;
    const env = Math.min(1, into * 4) * Math.min(1, (2 - into) * 3);
    let x = 0;
    chords[bar % chords.length].forEach((f, k) => { x += Math.sin(2 * Math.PI * f * t) * (0.09 - k * 0.015); });
    x *= env * Math.min(1, t * 2, (seconds - t) * 2);
    const c = t - 3.5; // a chirp at 3.5 s
    if (c > 0 && c < 0.25) x += Math.sin(2 * Math.PI * (2400 + 1800 * c) * c) * 0.12 * Math.sin((Math.PI * c) / 0.25);
    left[i] = x * (1 - t / seconds / 3); right[i] = x * (0.67 + t / seconds / 3); // drifts left to right
  }
  return [left, right];
}

/**
 * A short video with movement and sound: the sun rises over the hills while a bird flies past.
 * Encoded on the device with the browser's own video encoder, in a format the browser can play.
 */
async function video(): Promise<File> {
  const m = await import('mediabunny');
  const { w, h, fps, seconds, rate } = VIDEO;
  const mp4 = await m.getFirstEncodableVideoCodec(['avc'], { width: w, height: h });
  const codec = mp4 ?? await m.getFirstEncodableVideoCodec(['vp9', 'vp8'], { width: w, height: h });
  if (!codec) throw new Error();
  const format = mp4 ? new m.Mp4OutputFormat({ fastStart: 'in-memory' }) : new m.WebMOutputFormat();
  const audioCodec = await m.getFirstEncodableAudioCodec(format.getSupportedAudioCodecs(), { numberOfChannels: 2, sampleRate: rate });
  const output = new m.Output({ format, target: new m.BufferTarget() });
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const pic = await createImageBitmap(await photo(2, w + 200, h + 120));
  const grain = document.createElement('canvas');
  grain.width = grain.height = 256;
  const g = grain.getContext('2d')!, gd = g.createImageData(256, 256);
  for (let i = 0; i < gd.data.length; i += 4) { const v = Math.random() * 255; gd.data[i] = gd.data[i + 1] = gd.data[i + 2] = v; gd.data[i + 3] = 22; }
  g.putImageData(gd, 0, 0);
  const noise = ctx.createPattern(grain, 'repeat')!;
  const frames = new m.CanvasSource(canvas, { codec, bitrate: 8e6, keyFrameInterval: 1 });
  output.addVideoTrack(frames, { frameRate: fps });
  const sound = audioCodec ? new m.AudioBufferSource({ codec: audioCodec, bitrate: 128e3 }) : null;
  if (sound) output.addAudioTrack(sound);
  await output.start();
  for (let i = 0; i < fps * seconds; i++) {
    const t = i / (fps * seconds);
    ctx.drawImage(pic, -200 * t, -60 - 60 * t); // a slow pan
    ctx.fillStyle = `rgba(255, 190, 110, ${0.25 * (1 - t)})`; ctx.fillRect(0, 0, w, h); // morning light fades
    const bx = -80 + (w + 160) * t, by = h * 0.28 + Math.sin(t * 18) * 14, flap = Math.sin(i * 0.9) * 16;
    ctx.strokeStyle = '#1d2a2a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx - 26, by - flap); ctx.quadraticCurveTo(bx - 10, by - 8, bx, by); ctx.quadraticCurveTo(bx + 10, by - 8, bx + 26, by - flap); ctx.stroke();
    ctx.save(); ctx.translate(-((i * 37) % 256), -((i * 53) % 256)); ctx.fillStyle = noise; ctx.fillRect(0, 0, w + 256, h + 256); ctx.restore();
    await frames.add(i / fps, 1 / fps);
  }
  frames.close();
  if (sound) {
    const [l, r] = soundtrack(), buf = new AudioBuffer({ length: l.length, numberOfChannels: 2, sampleRate: rate });
    buf.copyToChannel(l as Float32Array<ArrayBuffer>, 0); buf.copyToChannel(r as Float32Array<ArrayBuffer>, 1);
    await sound.add(buf);
    sound.close();
  }
  await output.finalize();
  const ext = mp4 ? 'mp4' : 'webm';
  return new File([output.target.buffer!], `sample-video.${ext}`, { type: `video/${ext}` });
}

const fromBase64 = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
const speechBytes = async () => Uint8Array.from(atob((await import('./sample-speech')).default), (c) => c.charCodeAt(0));

/**
 * The same speech with background noise added on the device: a low hum, a fan's rumble and hiss,
 * so Noise Remover has something to remove. Saved as WAV.
 */
async function noisySpeech(): Promise<Blob> {
  const { encodeWav } = await import('./media');
  const ctx = new OfflineAudioContext(1, 1, 24000);
  const clean = await ctx.decodeAudioData((await speechBytes()).buffer as ArrayBuffer);
  const rate = clean.sampleRate, n = clean.length + rate; // half a second of noise before and after
  const out = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: rate });
  const src = clean.getChannelData(0), dst = out.getChannelData(0);
  let seed = 99, brown = 0;
  for (let i = 0; i < n; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    const white = (seed >>> 8) / 2 ** 23 - 1;
    brown = (brown + white * 0.02) * 0.995;
    const t = i / rate, j = i - rate / 2;
    dst[i] = (j >= 0 && j < src.length ? src[j] : 0) + white * 0.05 + brown * 0.6 + Math.sin(2 * Math.PI * 60 * t) * 0.03;
  }
  return encodeWav(out);
}

/** A dim, noisy photo, like one taken indoors at night with a phone. */
async function grainyPhoto(): Promise<Blob> {
  const pic = await createImageBitmap(await photo(1, 1600, 1067));
  const canvas = document.createElement('canvas');
  canvas.width = pic.width; canvas.height = pic.height;
  const ctx = canvas.getContext('2d')!;
  ctx.filter = 'brightness(0.55)'; ctx.drawImage(pic, 0, 0); ctx.filter = 'none';
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height), d = img.data;
  let r = 4242;
  for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) { // colour noise, as from a small sensor
    r = (Math.imul(r, 1664525) + 1013904223) | 0;
    d[i + c] += ((r >>> 24) - 128) / 4;
  }
  ctx.putImageData(img, 0, 0);
  return toBlob(canvas, 'image/jpeg', 0.92);
}

/** A 400 × 300 two-colour picture saved by a phone (made-up EXIF, turned a quarter turn), 1.5 KB. */
const HEIC = 'AAAAHGZ0eXBoZWljAAAAAG1pZjFoZWljbWlhZgAAAaJtZXRhAAAAAAAAACFoZGxyAAAAAAAAAABwaWN0AAAAAAAAAAAAAAAAAAAAADRpbG9jAAAAAERAAAIAAQAAAAABxgABAAAAAAAAAwwAAgAAAAAE0gABAAAAAAAAAOIAAAA4aWluZgAAAAAAAgAAABVpbmZlAgAAAAABAABodmMxAAAAABVpbmZlAgAAAQACAABFeGlmAAAAAA5waXRtAAAAAAABAAAA4WlwcnAAAADBaXBjbwAAAHlodmNDAQNwAAAAkAAAAAAAPPAA/P34+AAADwNgAAEAGEABDAH//wNwAAADAJAAAAMAAAMAPLoCQGEAAQAsQgEBA3AAAAMAkAAAAwAAAwA8oAyIBMfeW6kkprm4CGgwIAAAAwMgAAADACFiAAEAB0QBwXKwYkAAAAATY29scm5jbHgAAQANAAaAAAAAFGlzcGUAAAAAAAABkAAAASwAAAAQcGl4aQAAAAADCAgIAAAACWlyb3QDAAAAGGlwbWEAAAAAAAAAAQABBYECAwSFAAAAGmlyZWYAAAAAAAAADmNkc2MAAgABAAEAAAP2bWRhdAAAAwgoAa8E8oiwmpaVgEEyadv/rI///+tEfZf294aT0cYM7GDOTinQihDrdmD2mHfe3rH+R+Xen/93IJPQr5kgU4E7qzg5pNrwfw+U/l+D5pjlZYK+Nv3Wjwr2mb2VofUPpV+p4wEvxjcpE+SwtPwqkxiw2NC+3N5sB6mVxpiIquvQP/mJqqBpN1fPWD9rbZW0ClYQmPs7J9AHvOP61NM1GcPnx8L8qQSgXmlavt1NaVr116lAAAADAAADAAAo4ABlUvVKAAADAAFwDPBnUVlPDwgesCyDc/a5P2ud9P7zU/1Xdkpl7h92J6N4ixfa530/vMzQH039AeAe15Y88gmA/UGHVz8UAz0I7zGocTw6j0BmPqDDq5+KhdikoiK9A/8OKKwIge567oPWttlbQEXCSf/vJU2MCDRezW21n9zYXZvU+QW+k98t7t4TLr5fb7kAAAMAAAMAAAeMAAADAAADAAAFKXOEQ5Xp+4rpzoFGu1yftc76f3mp/qvQ7PTwEwgSSB0+19rnfT+8zNAf2vn2bzNMgpQj8QH6gw6ufigGeiEZ7H1jDKfoAZj6gw6ufioXYugFtvQP/DiisCIHueu6D1rbZW0BFwkn/7yVNjAg0Xs1ttZ/c2F2b1PkFvpPfLe7eEy6+X2+5AAAAwAAAwAClgAAAwAAAwAHsha9+U8PCB6wLKo/7XJ+1zvp/ean+q+Ps9PATCBMQ5JYvw+U/l+DdoECEPOzeZpkFMi3iA/UGHVz8UAz0RjPY+sYZVYADMfUGHVz8VC7FyssAwD/7kGXwIge567oPWttlbQEXCSf/vJU2MCDRezW21n9zYXZvU+QW+k98t7t4TLr5fb7kAAAAwAAAwA4oAAAAwAAAwAAAwAlgCl34cyvT9xXTnRe888b/UGHVz8VA2DUMPsvcPuxW2yIsX2ud9P7zM0CBjPQaqHdU8PG4mA/UGHVz8UAz0UjPY+sYZWo4DMfUGHVz8VC7GESpKNRJA70Hx6JKD9Nu/PRglMBjm5dyCI/rHAaQ+AAAAMAAAMAAAMCygAAAAZFeGlmAABNTQAqAAAACAAFAQ8AAgAAAAoAAABKARAAAgAAAAkAAABUARIAAwAAAAEABgAAATIAAgAAABQAAABeiCUABAAAAAEAAAByAAAAAFRlc3RNYWtlcgBQaG9uZSAxMgAAMjAyNjoxMjowOCAxMDowMDowMAAABAABAAIAAAACTgAAAAACAAUAAAADAAAAqAADAAIAAAACVwAAAAAEAAUAAAADAAAAwAAAAAAAAAAlAAAAAQAAAC4AAAABAAAAHgAAAAEAAAB6AAAAAQAAABkAAAABAAAACgAAAAE=';

export async function sampleFiles(kind: Sample): Promise<File[]> {
  const pdf = async (name: string, b: Promise<Blob>) => new File([await b], name, { type: 'application/pdf' });
  const jpg = async (n: number) => new File([await photo(n)], n ? `sample-photo-${n + 1}.jpg` : 'sample-photo.jpg', { type: 'image/jpeg' });
  const image = async (name: string, b: Blob | Uint8Array, type: string) => new File([b as BlobPart], name, { type });
  if (kind === 'photo') return [await jpg(0)];
  if (kind === 'photos') return [await jpg(0), await jpg(1), await jpg(2)];
  if (kind === 'exif-photo') return [await image('sample-photo.jpg', withExif(new Uint8Array(await (await photo(0, 1600, 1067)).arrayBuffer())), 'image/jpeg')];
  if (kind === 'compare') return [await image('sample-before.jpg', await photo(2, 1600, 1067), 'image/jpeg'), await image('sample-after.jpg', await photo(2, 1600, 1067, cabin), 'image/jpeg')];
  if (kind === 'logo') return [await image('sample-logo.png', await logo(), 'image/png')];
  if (kind === 'heic') return [await image('sample-phone.heic', Uint8Array.from(atob(HEIC), (c) => c.charCodeAt(0)), 'image/heic')];
  if (kind === 'video') return [await video()];
  if (kind === 'portrait') return [await image('sample-portrait.jpg', fromBase64((await import('./sample-portrait')).default), 'image/jpeg')];
  if (kind === 'group') return [await image('sample-group.jpg', fromBase64((await import('./sample-group')).default), 'image/jpeg')];
  if (kind === 'text-photo') return [await image('sample-page.jpg', await scannedPage(), 'image/jpeg')];
  if (kind === 'small-photo') return [await image('sample-small.jpg', await photo(0, 480, 320), 'image/jpeg')];
  if (kind === 'grainy-photo') return [await image('sample-night.jpg', await grainyPhoto(), 'image/jpeg')];
  if (kind === 'cabin-photo') return [await image('sample-cabin.jpg', await photo(2, 1600, 1067, cabin), 'image/jpeg')];
  if (kind === 'speech') return [new File([(await speechBytes()) as BlobPart], 'sample-speech.mp3', { type: 'audio/mpeg' })];
  if (kind === 'noisy-speech') return [new File([await noisySpeech()], 'sample-noisy-speech.wav', { type: 'audio/wav' })];
  if (kind === 'scan') return [await pdf('sample-scan.pdf', scan())];
  if (kind === 'locked-pdf') {
    const { encrypt } = await import('./qpdf');
    const locked = await encrypt(new Uint8Array(await (await report()).arrayBuffer()), SAMPLE_PASSWORD, { print: true, copy: true, edit: true });
    return [await pdf('sample-locked.pdf', Promise.resolve(pdfBlob(locked)))];
  }
  const first = await pdf('sample-report.pdf', report());
  return kind === 'pdf' ? [first] : [first, await pdf('sample-invoice.pdf', invoice())];
}
