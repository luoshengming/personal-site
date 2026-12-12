import { expect, test } from '@playwright/test';
import { site } from '../src/data/site';

test.use({
  // Headless Chromium normally hides the desktop scrollbar.
  launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] },
  viewport: { width: 1440, height: 950 },
});

test('retains valid shared and folder URLs after the service worker takes control', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), {
      timeout: 15000,
    })
    .toBe(true);
  await page.goto('/subscribe/?source=rss');
  await expect(page.getByRole('heading', { name: '订阅数字花园' })).toBeVisible();
  const missing = await page.goto('/missing-page-for-navigation-test/');
  expect(missing?.status()).toBe(404);
  await context.setOffline(true);
  await page.goto('/notes?ref=feed');
  await expect(page.getByRole('heading', { name: '笔记档案' })).toBeVisible();
  await page.goto('/unknown-offline-page/');
  await expect(page.getByRole('heading', { name: '找不到这页' })).toBeVisible();
});

test('keeps the masthead in place when switching between long and short pages', async ({
  page,
}) => {
  const nav = page.getByRole('navigation', { name: '主导航', exact: true });
  const controls = page.getByRole('banner').locator('a:visible, button:visible');
  const positions = async () => {
    await page.evaluate(() => document.fonts.ready);
    return controls.evaluateAll((items) =>
      items.map((item) => {
        const { x, y } = item.getBoundingClientRect();
        return { x, y };
      }),
    );
  };

  await page.goto('/projects/');
  // Keep the same long/short contrast as both collections grow.
  const height = await page.evaluate(() => document.documentElement.scrollHeight + 50);
  await page.setViewportSize({ width: 1440, height });
  const shortPage = await positions();
  await nav.getByRole('link', { name: '笔记' }).click();
  await expect(nav.getByRole('link', { name: '笔记' })).toHaveAttribute('aria-current', 'page');
  await page.addStyleTag({ content: 'main { min-height: 110vh; }' });
  expect(await positions()).toEqual(shortPage);

  await nav.getByRole('link', { name: '项目' }).click();
  await expect(nav.getByRole('link', { name: '项目' })).toHaveAttribute('aria-current', 'page');
  expect(await positions()).toEqual(shortPage);
});

test('dismisses the mobile menu when the reader returns to the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/notes/');
  const summary = page.locator('[data-mobile-nav] summary');
  const menu = page.getByRole('navigation', { name: '移动端导航' });
  await summary.click();
  await expect(menu.getByRole('link', { name: '笔记' })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('heading', { level: 1 }).click({ position: { x: 5, y: 5 } });
  await expect(menu).toBeHidden();
  await summary.press('Enter');
  await menu.getByRole('link', { name: '关于' }).press('Tab');
  await expect(menu).toBeHidden();
  await summary.press('Enter');
  await menu.getByRole('link', { name: '项目' }).press('Escape');
  await expect(summary).toBeFocused();
  await expect(menu).toBeHidden();
});

test('opens the featured note from its illustration with a single keyboard stop', async ({
  page,
}) => {
  await page.goto('/');
  const feature = page.locator('section[aria-labelledby="cover-title"]');
  await expect(feature.getByRole('link')).toHaveCount(1);
  const title = (await feature.getByRole('heading').textContent()) ?? '';
  const image = await feature.getByRole('img').boundingBox();
  if (!image) throw new Error('Missing cover image');
  await page.mouse.click(image.x + image.width / 2, image.y + image.height / 2);
  await expect(page.getByRole('article').getByRole('heading', { level: 1 })).toHaveText(title);
});

test('keeps navigation and reading controls reachable with enlarged text', async ({ page }) => {
  const session = await page.context().newCDPSession(page);
  await session.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 32 } });
  await page.setViewportSize({ width: 320, height: 800 });
  for (const route of [
    '/',
    '/notes/',
    '/search/',
    '/observatory/',
    '/notes/2026-11-12-building-luoshengming-cn/',
  ]) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    const summary = page.locator('[data-mobile-nav] summary');
    await expect(summary).toBeInViewport({ ratio: 1 });
    await summary.click();
    await expect(page.getByRole('navigation', { name: '移动端导航' })).toBeInViewport({ ratio: 1 });
    await summary.press('Escape');
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.offsetWidth,
      ),
      route,
    ).toBe(0);
  }
});

test.describe('exploring the garden without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 800 } });

  test('takes the illustrated route to the comparison and switches examples', async ({ page }) => {
    await page.goto('./');
    const map = page.getByRole('navigation', { name: '花园地图' });
    await expect(map.getByRole('link')).toHaveCount(4);
    await map.getByRole('link', { name: /观测台/ }).click();
    await expect(page).toHaveURL(/\/observatory\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('同一座花园');
    await expect(page.getByText('NoteCoverImage.astro', { exact: true })).toBeVisible();
    await page.getByRole('radio', { name: '离线阅读' }).check();
    await expect(page.getByText('sw-src.js', { exact: true })).toBeVisible();
    await expect(page.getByText('NoteCoverImage.astro', { exact: true })).toBeHidden();
    await page.getByRole('radio', { name: '离线阅读' }).press('ArrowLeft');
    await expect(page.getByText('Toc.astro', { exact: true })).toBeVisible();
    await expect(page.getByText('toc-tracker.tsx', { exact: true })).toBeVisible();
  });

  test('opens a project note and offers the same article on the other site', async ({ page }) => {
    await page.goto('./projects/astro-garden/');
    const journal = page.getByRole('region', { name: '项目手记' });
    await journal.getByRole('link', { name: /从 0 到 1 搭建 luoshengming.cn/ }).click();
    await expect(page).toHaveURL(/\/notes\/2026-11-12-building-luoshengming-cn\/$/);
    const otherSite = page.getByRole('link', { name: '在另一站阅读本文' });
    await expect(otherSite).toHaveAttribute(
      'href',
      `${site.author.site}/notes/2026-11-12-building-luoshengming-cn/`,
    );
  });
});

test('shows the most recently revised note and returns to a section on this device', async ({
  page,
}) => {
  await page.goto('./');
  const dates = await page
    .getByRole('region', { name: '最近更新' })
    .locator('time')
    .evaluateAll((elements) => elements.map((el) => Date.parse(el.getAttribute('datetime') ?? '')));
  expect(dates.length).toBeGreaterThan(0);
  expect(dates.every(Number.isFinite)).toBe(true);
  expect(dates).toEqual(dates.toSorted((a, b) => b - a));
  await page.goto('./notes/2026-11-12-building-luoshengming-cn/');
  const heading = page.getByRole('heading', { name: '2. basePath 与自定义域名' });
  await heading.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('[data-reading-toc]:visible [aria-current]')).toContainText('basePath');
  await page.goto('./');
  const resume = page.getByRole('link', { name: /继续阅读/ });
  await expect(resume).toContainText('basePath');
  await resume.click();
  await expect(page.locator('article :target')).toHaveText('2. basePath 与自定义域名');
  await page.goto('./');
  await page.getByRole('button', { name: '清除阅读位置' }).click();
  await page.reload();
  await expect(resume).toHaveCount(0);
});

test('the illustration follows appearance and a random note opens', async ({ page }) => {
  await page.goto('./');
  const map = page.getByRole('navigation', { name: '花园地图' });
  await page.setViewportSize({ width: 820, height: 900 });
  const marker = map.getByRole('link', { name: '观测台' });
  await expect(marker).toBeInViewport({ ratio: 1 });
  expect(await marker.evaluate((link) => link.getBoundingClientRect().height)).toBeLessThanOrEqual(
    48,
  );
  const artwork = () =>
    map.evaluate(async (el) => {
      const image = new Image();
      image.src = getComputedStyle(el).backgroundImage.slice(5, -2);
      await image.decode();
      return image.currentSrc;
    });
  const day = await artwork();
  await page.getByRole('button', { name: '切换到深色模式' }).click();
  await expect.poll(artwork).not.toBe(day);
  await page.getByRole('button', { name: '随便读一篇' }).click();
  await expect(page.locator('article[data-pagefind-filter="kind:note"]')).toBeVisible();
});
