// "Try with a sample" (#95): every tool that offers it opens the sample without an error and
// without asking another site for anything, and the button goes away.
import { readFileSync, readdirSync } from 'node:fs';
import { download, expect, openFlow, openTool, pdfPages, selected, test } from './helpers';

const DIR = new URL('../src/tools/impl/', import.meta.url);
const withSample = readdirSync(DIR).filter((f) => /<Dropzone sample=/.test(readFileSync(new URL(f, DIR), 'utf8'))).map((f) => ({ slug: f.replace(/\.tsx$/, '') }));
const button = 'Try with a sample';

for (const { slug } of selected(withSample)) {
  test(`${slug} opens its sample`, async ({ page }) => {
    await openTool(page, slug);
    const before = await page.locator('.tool-root').innerText();
    const asked: string[] = [];
    page.on('request', (r) => { if (/^https?:/.test(r.url()) && new URL(r.url()).host !== new URL(page.url()).host) asked.push(r.url()); });
    await page.getByRole('button', { name: button }).click();
    await expect(page.getByRole('button', { name: button })).toHaveCount(0, { timeout: 20_000 });
    await expect.poll(() => page.locator('.tool-root').innerText(), { timeout: 20_000 }).not.toBe(before);
    await page.waitForTimeout(500);
    await expect(page.locator('.tool-root .error').filter({ hasText: /\S/ })).toHaveCount(0);
    expect(asked).toEqual([]);
  });
}

test('merge-pdf: the two samples merge into one file', async ({ page }) => {
  await openTool(page, 'merge-pdf');
  await page.getByRole('button', { name: button }).click();
  await expect(page.locator('.tool-root')).toContainText('4 pages');
  const { path } = await download(page, () => page.getByRole('button', { name: 'Merge PDFs' }).click());
  expect(await pdfPages(path)).toEqual(Array(4).fill('595x842r0'));
});

test('image-compressor: the sample shows a real saving', async ({ page }) => {
  await openTool(page, 'image-compressor');
  await page.getByRole('button', { name: button }).click();
  const badge = page.locator('.savings');
  await expect(badge).toBeVisible({ timeout: 20_000 });
  expect(Number((await badge.innerText()).match(/\d+/)![0])).toBeGreaterThan(40);
});

test('image flows open the samples', async ({ page }) => {
  await openFlow(page, 'image-flows');
  await page.getByRole('button', { name: button }).click();
  await expect(page.locator('.dropzone').first()).toContainText('3 photos', { timeout: 20_000 });
});
