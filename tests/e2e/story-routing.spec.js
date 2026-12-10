import { test, expect } from '@playwright/test';

// Regression coverage for the per-entry manifest contract:
// - index.html declares src/data/story.json
// - alojamento.html declares src/data/stories/o-alojamento.json
// - ?story= remains a dev/E2E-only override and wins over the declaration
const bypassSensoryDialog = () => {
  try {
    localStorage.setItem('hwc.sensoryMode', 'immersive-fx');
  } catch {}
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(bypassSensoryDialog);
});

async function boot(page, path) {
  await page.goto(path);
  await page.waitForFunction(() => !!window.__cinematicPlayer);
  const identity = await page.evaluate(() => ({
    storyId: window.__cinematicPlayer.story.id,
    storyTitle: window.__cinematicPlayer.story.title,
    title: document.title,
    heading: document.querySelector('#story-title')?.textContent?.trim()
  }));
  return identity;
}

test('index entry boots the main story', async ({ page }) => {
  const identity = await boot(page, '/index.html');
  expect(identity.storyId).toBe('main-story');
  expect(identity.storyTitle).toBe('A Casa que Respira');
  expect(identity.heading).toBe('A Casa que Respira');
});

test('alojamento entry boots its declared story', async ({ page }) => {
  const identity = await boot(page, '/alojamento.html');
  expect(identity.storyId).toBe('o-alojamento');
  expect(identity.storyTitle).toBe('O Alojamento');
  expect(identity.title).toBe('O Alojamento');
  expect(identity.heading).toBe('O Alojamento');
});

test('dev story override still wins over the declared manifest', async ({ page }) => {
  const identity = await boot(page, '/?story=tests/fixtures/story.json');
  expect(identity.storyId).toBe('test-story');
  expect(identity.storyTitle).toBe('A Casa que Respira');
});

test('an unsafe declared manifest fails closed', async ({ page }) => {
  await page.goto('/tests/fixtures/unsafe-entry.html');
  await expect(page.locator('#error-screen')).toBeVisible();
  await expect(page.locator('#player')).toBeHidden();
  await expect(page.locator('#error-screen')).toContainText(/conteúdo|narrativa/i);
});
