import { test, expect } from '@playwright/test';

test('sensory dialog and catalog controls exist', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#sensory-dialog')).toBeAttached();
  await expect(page.locator('#sensory-mode-fx')).toBeAttached();
  await expect(page.locator('#sensory-mode-safe')).toBeAttached();
  await expect(page.locator('#catalog-button')).toBeAttached();
  await expect(page.locator('#toggle-sensory-mode')).toBeAttached();
});

test('first visit shows the sensory dialog and boots after a choice', async ({ page }) => {
  // Real first-visit path: Playwright's webdriver bypass must not hide the bug
  // where the gate awaited a click on a dialog that was never unhidden.
  await page.addInitScript(() => {
    try { Object.defineProperty(navigator, 'webdriver', { get: () => false }); } catch {}
    try {
      localStorage.removeItem('hwc.sensoryMode');
      localStorage.removeItem('horror_comic_sensory_mode');
    } catch {}
  });
  await page.goto('/');
  await expect(page.locator('#sensory-dialog')).toBeVisible();
  await page.locator('#sensory-mode-safe').click();
  await expect(page.locator('#sensory-dialog')).toBeHidden();
  await expect(page.locator('#player')).toHaveAttribute('data-frame-id', /.+/);
  await expect(page.locator('#frame-image')).toBeVisible();
  const mode = await page.evaluate(() => localStorage.getItem('hwc.sensoryMode'));
  expect(mode).toBe('safe-accessible');
});
