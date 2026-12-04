import { test, expect } from '@playwright/test';

test('production PWA exposes install metadata and serves the cached shell offline after warm-up', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#7654B5');
  const manifest = await page.evaluate(async () => (await fetch('/manifest.webmanifest')).json());
  expect(manifest.name).toBe('Sankalp');
  expect(manifest.display).toBe('standalone');
  expect(manifest.icons).toHaveLength(2);
  await page.getByRole('button', { name: /tap to begin/i }).click();
  await page.evaluate(async () => { if ('serviceWorker' in navigator) await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  const cachedResponse = await page.evaluate(async () => { const response = await fetch('/'); return { ok: response.ok, text: await response.text() }; });
  expect(cachedResponse.ok).toBe(true);
  expect(cachedResponse.text).toContain('Sankalp');
});
