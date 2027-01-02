import { expect, test, type Page } from '@playwright/test';
import { consent } from '../../content/en/consent';

type View = { page: string; session_id: string; is_new_visitor: boolean; load_time: number | null; referrer: string };

const banner = (page: Page) => page.getByRole('region', { name: consent.label });
const answer = (page: Page, name: string) => banner(page).getByRole('button', { name, exact: true }).click();
const openSettings = (page: Page) => page.getByRole('contentinfo').getByRole('button', { name: consent.label }).click();

/** Collects every page view the browser sends. */
function watchViews(page: Page): View[] {
  const views: View[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/page-view') views.push(request.postDataJSON());
  });
  return views;
}

async function visit(page: Page, label: string, path: string) {
  await page.getByRole('navigation').getByRole('link', { name: label }).click();
  await expect(page).toHaveURL(path);
}

/** Long enough for a wrongly sent view to show up. */
const settle = (page: Page) => page.waitForTimeout(400);

const storedVisit = (page: Page) =>
  page.evaluate(() => [sessionStorage.getItem('eb-visit-id'), localStorage.getItem('eb-visited')]);

test('sends and stores nothing before an answer', async ({ page }) => {
  const views = watchViews(page);
  await page.goto('/');
  await expect(banner(page)).toBeVisible();
  await visit(page, 'Contact Us', '/contact');
  await expect(banner(page)).toBeVisible();
  await settle(page);
  expect(views).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('sends nothing after Decline', async ({ page }) => {
  const views = watchViews(page);
  await page.goto('/');
  await answer(page, consent.decline);
  await expect(banner(page)).toBeHidden();
  await visit(page, 'Contact Us', '/contact');
  await page.reload();
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await settle(page);
  await expect(banner(page)).toBeHidden();
  expect(views).toEqual([]);
  expect(await storedVisit(page)).toEqual([null, null]);
});

test('sends one view per page after Accept', async ({ page }) => {
  const views = watchViews(page);
  await page.goto('/?utm_source=test', { referer: 'https://www.example.com/private?q=1' });
  await answer(page, consent.accept);
  await expect.poll(() => views.length).toBe(1);
  await visit(page, 'Contact Us', '/contact');
  await expect.poll(() => views.length).toBe(2);
  await visit(page, 'Home', '/');
  await settle(page);

  expect(views.map((view) => view.page)).toEqual(['/', '/contact', '/']);
  expect(views.map((view) => view.is_new_visitor)).toEqual([true, false, false]);
  expect(views.map((view) => view.referrer)).toEqual(['https://www.example.com', '', '']);
  expect(views[0].load_time).toBeGreaterThan(0);
  expect(views.slice(1).map((view) => view.load_time)).toEqual([null, null]);
  expect(new Set(views.map((view) => view.session_id)).size).toBe(1);

  // The answer is remembered, and a reload is a new full page load.
  await page.reload();
  await expect.poll(() => views.length).toBe(4);
  await expect(banner(page)).toBeHidden();
  expect(views[3].load_time).toBeGreaterThan(0);
});

test('Cookie settings can withdraw consent', async ({ page }) => {
  const views = watchViews(page);
  await page.goto('/');
  await answer(page, consent.accept);
  await expect.poll(() => views.length).toBe(1);

  await openSettings(page);
  await expect(banner(page)).toBeFocused();
  await answer(page, consent.decline);
  await expect(page.getByRole('button', { name: consent.label })).toBeFocused();
  expect(await storedVisit(page)).toEqual([null, null]);
  await visit(page, 'Contact Us', '/contact');
  await settle(page);
  expect(views).toHaveLength(1);
});

test('Global Privacy Control counts as Decline, even after an earlier Accept', async ({ page }) => {
  await page.addInitScript((record) => {
    Object.defineProperty(navigator, 'globalPrivacyControl', { value: true });
    localStorage.setItem('eb-consent', JSON.stringify(record));
  }, { analytics: 'granted', version: '2027-01-v1', decidedAt: new Date().toISOString() });
  const views = watchViews(page);
  await page.goto('/');
  await visit(page, 'Contact Us', '/contact');
  await settle(page);
  await expect(banner(page)).toBeHidden();
  expect(views).toEqual([]);

  await openSettings(page);
  await expect(banner(page)).toContainText(consent.privacyControl);
  await answer(page, consent.close);
  await expect(banner(page)).toBeHidden();
});

const DAY = 24 * 60 * 60 * 1000;
for (const [name, version, age, asksAgain] of [
  ['an 11-month-old answer still counts', '2027-01-v1', 330 * DAY, false],
  ['asks again after 12 months', '2027-01-v1', 367 * DAY, true],
  ['asks again when the policy changes', 'older-version', 0, true],
] as const) {
  test(name, async ({ page }) => {
    await page.addInitScript((record) => localStorage.setItem('eb-consent', JSON.stringify(record)), {
      analytics: 'granted',
      version,
      decidedAt: new Date(Date.now() - age).toISOString(),
    });
    const views = watchViews(page);
    await page.goto('/');
    if (asksAgain) await expect(banner(page)).toBeVisible();
    else await expect.poll(() => views.length).toBe(1);
    await settle(page);
    await expect(banner(page)).toBeVisible({ visible: asksAgain });
    expect(views).toHaveLength(asksAgain ? 0 : 1);
  });
}

test('both answers are equally easy to choose', async ({ page }) => {
  await page.goto('/');
  const boxes = await Promise.all(
    [consent.accept, consent.decline].map((name) => banner(page).getByRole('button', { name }).boundingBox()),
  );
  const [accept, decline] = boxes;
  expect(accept?.width).toBeCloseTo(decline?.width ?? 0, 0);
  expect(accept?.height).toBe(decline?.height);
  expect(accept?.height).toBeGreaterThanOrEqual(44);
  // The end of the page can still be scrolled clear of the banner.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const footer = await page.getByRole('contentinfo').boundingBox();
  const card = await banner(page).boundingBox();
  expect((footer?.y ?? 0) + (footer?.height ?? 0)).toBeLessThanOrEqual(card?.y ?? 0);
});
