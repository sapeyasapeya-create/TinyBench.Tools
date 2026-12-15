/** Reading text in scanned pages (src/components/OcrFallback.tsx, src/lib/ocr.ts). */
export default {
  onePage: 'Page {page} has no text layer: it is probably scanned images. Read it with OCR, on this device:',
  manyPages: { other: '{n} pages have no text layer: they are probably scanned images. Read them with OCR, on this device:' },
  language: 'Language of the document',
  readOne: 'Read the scanned page with OCR',
  readMany: { other: 'Read {n} scanned pages with OCR' },
  progress: 'OCR progress',
  starting: 'Starting the text reader…',
  reading: 'Reading page {page} ({done} of {total})…',
  noData: 'No recognition data for "{language}".',
} as const;
