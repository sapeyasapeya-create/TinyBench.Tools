// Spanish (#69): its pages fit a phone, and the first tools do their job through Spanish buttons.
import { readFileSync, readdirSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { test, expect, overflow } from '../helpers';

const pages = () => (readdirSync('dist-langs/es', { recursive: true }) as string[]).filter((f) => f.endsWith('index.html')).map((f) => `/es/${f.replace(/index\.html$/, '')}`);

test('every page is in Spanish and fits a small phone', async ({ page }) => {
  test.setTimeout(180_000);
  expect(pages().length).toBeGreaterThanOrEqual(22);
  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 780 });
    for (const path of pages()) {
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', 'es');
      expect(await overflow(page), `${path} at ${width} px`).toBeLessThanOrEqual(0);
    }
  }
});

test('privacy page says the English version counts, and pages say AI translated them', async ({ page }) => {
  await page.goto('/es/privacy/');
  await expect(page.getByTestId('english-counts')).toContainText('prevalece la versión en inglés');
  await expect(page.getByTestId('by-ai')).toContainText('tradujo una IA');
  await expect(page.getByTestId('by-ai').getByRole('link')).toHaveCount(2);
});

test('merge-pdf joins two files', async ({ page }) => {
  const pdf = async () => { const d = await PDFDocument.create(); d.addPage(); return Buffer.from(await d.save()); };
  await page.goto('/es/tools/merge-pdf/');
  await page.locator('input[type=file]').first().setInputFiles([
    { name: 'a.pdf', mimeType: 'application/pdf', buffer: await pdf() }, { name: 'b.pdf', mimeType: 'application/pdf', buffer: await pdf() },
  ]);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unir PDF' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('unido.pdf');
  expect((await PDFDocument.load(readFileSync((await file.path())!))).getPageCount()).toBe(2);
});

test('json-formatter explains a mistake, and base64 and passwords work', async ({ page }) => {
  await page.goto('/es/tools/json-formatter/');
  await page.getByRole('textbox', { name: 'Entrada' }).fill('{"a":1,}');
  await expect(page.getByText(/línea 1, columna \d/)).toBeVisible();
  await page.goto('/es/tools/base64/');
  await page.getByRole('textbox').first().fill('mañana');
  await expect(page.getByText('bWHDsWFuYQ==')).toBeVisible();
  await page.goto('/es/tools/password-generator/');
  await expect(page.getByText(/Muy fuerte/)).toBeVisible();
});

test('search finds tools by Spanish words', async ({ page }) => {
  await page.goto('/es/', { waitUntil: 'networkidle' }); // the shortcut works once the page's code has loaded
  await page.keyboard.press('/');
  await page.keyboard.type('juntar pdf');
  await expect(page.getByRole('option').first()).toContainText('Unir PDF');
});

test('pages that tell search engines to stay away are not in the sitemap', () => {
  const listed = [...readFileSync('dist-langs/sitemap-0.xml', 'utf8').matchAll(/<loc>https:\/\/tinybench\.tools([^<]*)<\/loc>/g)].map((m) => m[1]);
  expect(listed.length).toBeGreaterThan(200);
  expect(listed.filter((p) => readFileSync(`dist-langs${p}index.html`, 'utf8').includes('content="noindex"'))).toEqual([]);
});
