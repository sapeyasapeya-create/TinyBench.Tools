// Sample files for "Try with a sample" (#95), drawn on the device when someone presses the button:
// nothing to download, so it works offline too. The content is made up and stays in English, like
// the sample text in other tools.
import type { PDFFont, PDFPage } from 'pdf-lib';

const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: 'application/pdf' });

/** 'pdfs' is two documents and 'photos' three pictures, for tools that combine files. */
export type Sample = 'pdf' | 'pdfs' | 'photo' | 'photos';

const SCENES = [
  { sky: ['#4a90d9', '#cfe6f7'], sun: '#fff6d8', hills: ['#7d9bb5', '#56788c', '#3f6650', '#2c4a35'], at: 0.72 },
  { sky: ['#4b2e63', '#f6a15b'], sun: '#ffe3a3', hills: ['#8a5670', '#643f5c', '#432c47', '#241a2c'], at: 0.35 },
  { sky: ['#2b7f86', '#e8f3d6'], sun: '#ffffff', hills: ['#7fb3a5', '#4f8f80', '#2f6d5e', '#1d4a41'], at: 0.55 },
] as const;

/** A landscape with film grain, so it has as much detail to compress as a camera photo. */
async function photo(n: number, w = 2400, h = 1600): Promise<Blob> {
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
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  let r = 12345 + n;
  for (let i = 0; i < d.length; i += 4) {
    r = (Math.imul(r, 1664525) + 1013904223) | 0;
    const grain = ((r >>> 24) - 128) / 14;
    d[i] += grain; d[i + 1] += grain; d[i + 2] += grain;
  }
  ctx.putImageData(img, 0, 0);
  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail()), 'image/jpeg', 0.95));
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

export async function sampleFiles(kind: Sample): Promise<File[]> {
  const pdf = async (name: string, b: Promise<Blob>) => new File([await b], name, { type: 'application/pdf' });
  const jpg = async (n: number) => new File([await photo(n)], n ? `sample-photo-${n + 1}.jpg` : 'sample-photo.jpg', { type: 'image/jpeg' });
  if (kind === 'photo') return [await jpg(0)];
  if (kind === 'photos') return [await jpg(0), await jpg(1), await jpg(2)];
  const first = await pdf('sample-report.pdf', report());
  return kind === 'pdf' ? [first] : [first, await pdf('sample-invoice.pdf', invoice())];
}
