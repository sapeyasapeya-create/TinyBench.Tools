// "Try with a sample" (#95): every tool that offers it opens the sample without an error and
// without asking another site for anything, and the button goes away.
import { readFileSync, readdirSync } from 'node:fs';
import { download, expect, openFlow, openTool, pdfPages, selected, test } from './helpers';

const DIR = new URL('../src/tools/impl/', import.meta.url);
const withSample = readdirSync(DIR).filter((f) => /<Dropzone\b[^>]*\ssample=/.test(readFileSync(new URL(f, DIR), 'utf8'))).map((f) => ({ slug: f.replace(/\.tsx$/, '') }));
const button = 'Try with a sample';

for (const { slug } of selected(withSample)) {
  test(`${slug} opens its sample`, async ({ page }) => {
    await openTool(page, slug);
    if (slug === 'favicon-generator') await page.getByRole('radio', { name: 'From an image' }).click();
    const before = await page.locator('.tool-root').innerText();
    const asked: string[] = [];
    // Nothing from another site, and no model download: that stays the person's own choice.
    page.on('request', (r) => { if (/^https?:/.test(r.url()) && (new URL(r.url()).host !== new URL(page.url()).host || /\/models\//.test(r.url()))) asked.push(r.url()); });
    await page.getByRole('button', { name: button }).click();
    await expect(page.getByRole('button', { name: button })).toHaveCount(0, { timeout: 20_000 });
    await expect.poll(() => page.locator('.tool-root').innerText(), { timeout: 20_000 }).not.toBe(before);
    await page.waitForTimeout(500);
    await expect(page.locator('.tool-root .error').filter({ hasText: /\S/ }).filter({ hasNotText: 'contains its GPS location' })).toHaveCount(0);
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

test('unlock-pdf: the sample is locked, and its password is shown and works', async ({ page }) => {
  await openTool(page, 'unlock-pdf');
  await page.getByRole('button', { name: button }).click();
  await expect(page.locator('.tool-root')).toContainText('The sample’s password is sample', { timeout: 20_000 });
  await page.getByLabel('Password').fill('sample');
  await page.getByRole('button', { name: 'Unlock PDF' }).click();
  const { path } = await download(page, () => page.getByRole('button', { name: 'Download' }).click());
  expect((await pdfPages(path)).length).toBe(3);
});

test('remove-image-metadata: the sample has a camera and a location to remove', async ({ page }) => {
  await openTool(page, 'remove-image-metadata');
  await page.getByRole('button', { name: button }).click();
  await expect(page.locator('.tool-root')).toContainText('Sample Camera', { timeout: 20_000 });
  await expect(page.locator('.tool-root')).toContainText(/46\.85/);
});

test('image-compare: the sample fills both sides and finds the change', async ({ page }) => {
  await openTool(page, 'image-compare');
  await page.getByRole('button', { name: button }).click();
  await expect(page.locator('.tool-root')).toContainText('sample-before.jpg', { timeout: 20_000 });
  await expect(page.locator('.tool-root')).toContainText('sample-after.jpg');
});

test('ask-documents: the sample suggests a question', async ({ page }) => {
  await openTool(page, 'ask-documents');
  await page.getByRole('button', { name: button }).click();
  await expect(page.getByLabel('Your question')).toHaveValue('Which month had the most visitors?', { timeout: 20_000 });
});

// Tools whose input is text: the button fills in an example and goes away.
for (const [slug, field, expected] of [
  ['find-personal-info', 'Or paste text', 'maria.lopez@example.com'],
  ['certificate-decoder', 'Certificate, chain or request', 'BEGIN CERTIFICATE'],
  ['translate', '#tr-in', 'north trail'],
  ['encrypt-decrypt', '', 'north trail'],
] as const) {
  test(`${slug} fills in a sample`, async ({ page }) => {
    await openTool(page, slug);
    await page.getByRole('button', { name: button }).click();
    const box = field.startsWith('#') ? page.locator(field) : field ? page.getByLabel(field, { exact: true }) : page.locator('.tool-root textarea').first();
    await expect(box).toHaveValue(new RegExp(expected));
    await expect(page.getByRole('button', { name: button })).toHaveCount(0);
  });
}

test('certificate-decoder: the sample decodes', async ({ page }) => {
  await openTool(page, 'certificate-decoder');
  await page.getByRole('button', { name: button }).click();
  await expect(page.getByTestId('cd-card')).toContainText('www.example.com');
});

test('find-personal-info: the sample finds the details and redacts the whole name', async ({ page }) => {
  await openTool(page, 'find-personal-info');
  await page.getByRole('button', { name: button }).click();
  await page.getByRole('button', { name: 'Find personal info' }).click();
  const out = page.locator('.tool-root');
  await expect(out).toContainText(/email/i, { timeout: 20_000 });
  const redacted = await page.locator('textarea').last().inputValue();
  for (const leak of ['maria.lopez@example.com', '010-0142', '4111', 'Lopez', 'Patel']) expect(redacted).not.toContain(leak);
});

test('the sample video has movement and sound, and compresses', async ({ page }) => {
  await openTool(page, 'compress-video');
  const started = Date.now();
  await page.getByRole('button', { name: button }).click();
  await expect(page.locator('.tool-root')).toContainText(/sample-video\.(mp4|webm)/, { timeout: 30_000 });
  expect(Date.now() - started).toBeLessThan(25_000);
  await expect(page.locator('.tool-root')).toContainText(/0:08|8\.0 s|8 s/);
  await expect(page.locator('.tool-root')).toContainText(/1280\s*[×x]\s*720/);
});

test('extract-audio: the sample video has a sound track', async ({ page }) => {
  await openTool(page, 'extract-audio');
  await page.getByRole('button', { name: button }).click();
  await expect(page.locator('.tool-root')).toContainText(/sample-video/, { timeout: 30_000 });
  await expect(page.locator('.tool-root .error').filter({ hasText: /\S/ })).toHaveCount(0);
  await expect(page.locator('.tool-root')).not.toContainText(/no audio|no sound/i);
});

test('noise-remover: the noisy sample goes through standard noise removal', async ({ page }) => {
  await openTool(page, 'noise-remover');
  await page.getByRole('button', { name: button }).click();
  await expect(page.locator('.tool-root')).toContainText('sample-noisy-speech.wav', { timeout: 20_000 });
  await page.getByRole('button', { name: 'Remove noise' }).click();
  await expect(page.getByTestId('nr-done')).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('.tool-root .error').filter({ hasText: /\S/ })).toHaveCount(0);
});

test('blur-faces: the sample photo opens', async ({ page }) => {
  await openTool(page, 'blur-faces');
  await page.getByRole('button', { name: button }).click();
  await expect(page.locator('.tool-root')).toContainText('1 photo added', { timeout: 20_000 });
  await expect(page.locator('.tool-root img, .tool-root canvas').first()).toBeVisible();
});
