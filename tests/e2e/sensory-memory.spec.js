import { test, expect } from '@playwright/test';

// Navigate backward into the memory-illusion frame and resolve in the same
// task that renders it, before the announce debounce can overwrite anything.
async function backwardIntoIllusion(page) {
  await page.evaluate(async () => {
    const player = window.__cinematicPlayer;
    const root = document.querySelector('#player');
    await new Promise((resolve) => {
      const observer = new MutationObserver(() => {
        if (root.dataset.frameId === 'frame-02') {
          observer.disconnect();
          resolve();
        }
      });
      observer.observe(root, { attributes: true, attributeFilter: ['data-frame-id'] });
      player.navigate(-1);
    });
  });
}

test('memory illusion latch persists after revisit on alojamento', async ({ page }) => {
  await page.goto('/alojamento.html');
  await page.waitForFunction(() => !!window.__cinematicPlayer);
  expect(await page.evaluate(() => window.__cinematicPlayer.story.id)).toBe('o-alojamento');
  await page.evaluate(() => { const p = window.__cinematicPlayer; p.pause(); if (p.index !== 2) p.moveTo(2, false); });
  await expect(page.locator('#player')).toHaveAttribute('data-frame-id', 'frame-03');
  // Backward arrival is the latch trigger; forward arrival must not latch.
  await backwardIntoIllusion(page);
  await expect(page.locator('#player')).toHaveAttribute('data-frame-id', 'frame-02');
  const afterFirst = await page.evaluate(() => ({
    description: document.querySelector('#frame-description')?.textContent,
    alt: document.querySelector('#frame-image')?.getAttribute('alt'),
    latched: JSON.parse(sessionStorage.getItem('hwc.latched:o-alojamento') || '[]'),
    tracked: window.__cinematicPlayer.latchedIllusions.has('frame-02')
  }));
  expect(afterFirst.description).toContain('parece ter se alongado');
  expect(afterFirst.alt).toBe('Corredor corrompido');
  expect(afterFirst.latched).toContain('frame-02');
  expect(afterFirst.tracked).toBe(true);
  // The latched description survives the announce debounce window.
  await page.waitForTimeout(700);
  await expect(page.locator('#frame-description')).toContainText('parece ter se alongado');
  // Revisit forward, then backward again: the session latch persists.
  await page.evaluate(() => { window.__cinematicPlayer.navigate(1); });
  await expect(page.locator('#player')).toHaveAttribute('data-frame-id', 'frame-03');
  await backwardIntoIllusion(page);
  await expect(page.locator('#player')).toHaveAttribute('data-frame-id', 'frame-02');
  const afterRevisit = await page.evaluate(() => ({
    description: document.querySelector('#frame-description')?.textContent,
    latched: JSON.parse(sessionStorage.getItem('hwc.latched:o-alojamento') || '[]')
  }));
  expect(afterRevisit.description).toContain('parece ter se alongado');
  expect(afterRevisit.latched).toContain('frame-02');
});

test('atomic purge on sensory toggle keeps current frame', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => !!window.__cinematicPlayer);
  await page.evaluate(() => { const p = window.__cinematicPlayer; p.pause(); if (p.index !== 0) p.moveTo(0, false); });
  const before = await page.locator('#player').getAttribute('data-frame-id');
  await page.locator('#toggle-sensory-mode').click({ force: true });
  await page.waitForTimeout(50);
  const after = await page.locator('#player').getAttribute('data-frame-id');
  expect(after).toBe(before);
});

test('reduced motion forces safe mode', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#sensory-dialog')).toBeAttached();
});
