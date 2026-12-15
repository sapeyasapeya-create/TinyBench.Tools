// The offline copy with more than one language (#66), on the build with the test language.
import { expect, test, waitForOfflineCopy } from '../helpers';
import type { Page } from '@playwright/test';

test.use({ serviceWorkers: 'allow' });

const saved = (page: Page) => page.evaluate(async () => {
  const out: string[] = [];
  for (const k of await caches.keys()) out.push(...(await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname));
  return out;
});
const status = (page: Page) => page.evaluate(() => new Promise<{ have: number; total: number; bytes: number }>((res) => {
  navigator.serviceWorker.addEventListener('message', (e) => res(e.data), { once: true });
  navigator.serviceWorker.ready.then((r) => r.active!.postMessage('status'));
}));

test('an English visitor saves no other language', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await waitForOfflineCopy(page);
  const files = await saved(page);
  expect(files.length).toBeGreaterThan(300);
  expect(files.filter((f) => /^\/en-xa\/|\/i18n\./.test(f))).toEqual([]);
});

test('one visit saves the language, and what it lacks opens in English', async ({ page, context }) => {
  await page.goto('/en-xa/', { waitUntil: 'networkidle' });
  await waitForOfflineCopy(page);
  await context.setOffline(true);

  await page.goto('/en-xa/tools/merge-pdf/', { waitUntil: 'load' });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^\[Mérgé/);
  await expect(page.locator('.dropzone')).toBeVisible();
  await page.keyboard.press('/');
  await page.getByRole('combobox').fill('split');
  await expect(page.getByRole('option').first()).toBeVisible();
  await page.keyboard.press('Escape');

  // Left in English on purpose (src/lib/languages.ts).
  await page.goto('/en-xa/tools/video-to-gif/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Video to GIF');
  await page.goto('/en-xa/nothing-here/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^\[Ñóthíñg/);
});

test('changing language saves the new one too, and Settings counts it', async ({ page, context, errors }) => {
  await page.goto('/settings/', { waitUntil: 'networkidle' });
  await waitForOfflineCopy(page);
  const english = await status(page);
  await page.goto('/en-xa/settings/', { waitUntil: 'networkidle' });
  await waitForOfflineCopy(page);
  const both = await status(page);
  expect(both.total).toBeGreaterThan(english.total + 100);
  expect(both.bytes - english.bytes).toBeGreaterThan(2e6);
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('section[aria-labelledby=set-offline] b').first()).toBeVisible();

  await context.setOffline(true);
  await page.goto('/about/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.goto('/en-xa/about/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-XA');
  errors.length = 0; // the visit counter can't load offline
});
