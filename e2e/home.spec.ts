import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { site } from '../src/data/site';

test('can reopen a visited article with its cover offline', async ({ context, page }) => {
  await page.goto('/');
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), {
      timeout: 15000,
    })
    .toBe(true);
  await page.getByRole('link', { name: /^阅读全文/ }).click();
  const cover = page.locator('.reader-art img');
  await expect
    .poll(() =>
      cover.evaluate(async (image: HTMLImageElement) =>
        Boolean(await caches.match(image.currentSrc)),
      ),
    )
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect
    .poll(() => cover.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
});

test("uses the selected note's cover on its page and sharing card", async ({ page }) => {
  await page.goto('/');
  const cover = page.locator('.feature-art img');
  const description = await cover.evaluate((image: HTMLImageElement) => image.alt);
  expect(description).toBeTruthy();
  await page.getByRole('link', { name: /^阅读全文/ }).click();
  const illustration = page.locator('.reader-art img');
  await expect(illustration).toHaveAttribute('alt', description);
  await expect
    .poll(() => illustration.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
    'content',
    description,
  );
  const sharingUrl = await page
    .locator('meta[property="og:image"]')
    .evaluate((meta: HTMLMetaElement) => meta.content);
  expect(sharingUrl).toBeTruthy();
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', sharingUrl);
  const preview = await page.evaluate(async (url) => {
    const resource = new URL(url);
    const image = new Image();
    image.src = resource.pathname + resource.search;
    await image.decode();
    return { width: image.naturalWidth, height: image.naturalHeight };
  }, sharingUrl);
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
    'content',
    String(preview.width),
  );
  await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute(
    'content',
    String(preview.height),
  );
});

test('lists com, cn and lab projects and opens one from the home page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const projects = page.locator('.project-list .project-entry');
  await expect(projects.getByRole('heading', { level: 3 })).toHaveText([
    '数字花园 .com',
    '数字花园 .cn',
    'Luo Lab',
  ]);
  const homeTitle = await page.title();
  await projects.first().click();
  await expect(page.getByRole('heading', { level: 1, name: '数字花园 .com' })).toBeVisible();
  await expect(page).not.toHaveTitle(homeTitle);
});

for (const route of [
  '/',
  '/projects/',
  '/projects/personal-site/',
  '/projects/lab/',
  '/notes/2026-11-20-why-another-site/',
  '/observatory/',
  '/projects/astro-garden/',
]) {
  test(`${route} has no automatically detectable accessibility violations`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('opens the search page', async ({ page }) => {
  await page.goto('/search/');
  await expect(page.getByRole('heading', { name: '搜索' })).toBeVisible();
  await expect(page.getByRole('searchbox', { name: '搜索标题、正文或标签' })).toBeVisible();
});

test('switches and inspects botanical plates using the keyboard', async ({ page }) => {
  await page.goto('/');
  const fern = page.getByRole('radio', { name: '图版 1 · 蕨' });
  await fern.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: '图版 2 · 银杏' })).toBeChecked();
  const open = page.getByRole('button', { name: '放大银杏图版' });
  await open.click();
  const viewer = page.getByRole('dialog', { name: /Ginkgo biloba/ });
  await expect(viewer.getByRole('img')).toBeVisible();
  const zoom = viewer.getByRole('button', { name: '查看原寸' });
  await zoom.click();
  await expect(zoom).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(open).toBeFocused();
  await open.click();
  await expect(viewer).toBeVisible();
  await page.mouse.click(4, 4);
  await expect(viewer).toBeHidden();
});

test.describe('mobile reading without JavaScript', () => {
  test.use({
    javaScriptEnabled: false,
    hasTouch: true,
    colorScheme: 'dark',
    viewport: { width: 390, height: 844 },
  });

  test('opens the menu, reads a note and follows its contents', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#fcfbf9');
    await page.getByText('打开菜单', { exact: true }).locator('..').click();
    await page
      .getByRole('navigation', { name: '移动端导航' })
      .getByRole('link', { name: '笔记' })
      .click();
    await page.locator('main a[href*="why-another-site"]').click();
    await page.locator('details.mobile-toc summary').click();
    await page
      .getByRole('navigation', { name: '目录' })
      .getByRole('link', { name: '两种构建方式' })
      .click();
    await expect(page.locator('[data-reader-tools]')).toBeHidden();
    const targets = page.locator(
      'article .mobile-toc summary, article .mobile-toc nav a, footer a',
    );
    for (const target of await targets.all()) {
      const box = await target.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
      expect(box?.width).toBeGreaterThanOrEqual(44);
    }
    await expect(page).toHaveURL(/#/);
    await expect(page.getByRole('heading', { name: '两种构建方式' })).toBeInViewport();
  });
});

test.describe('static discovery without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('switches botanical plates with native radios', async ({ page }) => {
    await page.goto('/');
    const fern = page.getByRole('radio', { name: '图版 1 · 蕨' });
    const ginkgo = page.getByRole('radio', { name: '图版 2 · 银杏' });
    await expect(fern).toBeChecked();
    await page.locator('label[for="plate-ginkgo"]').click();
    await expect(ginkgo).toBeChecked();
    await expect(page.locator('#plate-ginkgo + figure img')).toBeVisible();
    await expect(page.locator('#plate-fern + figure img')).toBeHidden();
  });

  test('lists the complete archive without scripts', async ({ page }) => {
    await page.goto('/notes/');
    await expect(page.locator('[data-note-row]')).toHaveCount(4);
    await expect(page.getByRole('button', { name: '浏览全部笔记' })).toHaveCount(0);
    await expect(page.locator('[data-save-note]').first()).toBeHidden();
  });
});

test('keeps the narrow mobile header and menu inside the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() =>
      page.evaluate(() => {
        const root = document.documentElement;
        return root.scrollWidth - root.offsetWidth;
      }),
    )
    .toBe(0);
  await page.getByText('打开菜单', { exact: true }).locator('..').click();
  const menu = page.getByRole('navigation', { name: '移动端导航' });
  await expect(menu).toBeInViewport({ ratio: 1 });
});

test('uses the system appearance when preference storage is unavailable', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage unavailable', 'SecurityError');
      },
    });
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const tint = page.locator('meta[name="theme-color"]');
  await expect(tint).toHaveAttribute('content', '#0a0d09');
  await page.getByRole('button', { name: '切换到浅色模式' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(tint).toHaveAttribute('content', '#fcfbf9');
});

test('falls back to the system appearance for an unknown stored theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('theme', 'sepia'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const toggle = page.getByRole('button', { name: '切换到浅色模式' });
  await expect(toggle.locator('svg[aria-hidden="true"]')).toHaveCount(2);
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');
});

test('keeps open tabs on the same theme when one of them switches', async ({ context, page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '切换到深色模式' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  const other = await context.newPage();
  await other.goto('/');
  await expect(other.locator('html')).toHaveAttribute('data-theme', 'dark');
  await other.getByRole('button', { name: '切换到浅色模式' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(other.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('keeps botanical engravings visible with forced system colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('figure:visible img')).toHaveCSS('mix-blend-mode', 'normal');
  await page.getByRole('button', { name: '放大蕨图版' }).click();
  await expect(page.getByRole('dialog').getByRole('img')).toHaveCSS('filter', 'none');
});

test('keeps control borders distinguishable from the paper in both themes', async ({ page }) => {
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/search/?q=复利');
    const contrast = await page.locator('.search-scopes').evaluate((field) => {
      const parse = (value: string) => {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Missing canvas context');
        context.fillStyle = value;
        context.fillRect(0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
      };
      const luminance = (rgb: number[]) => {
        const [r, g, b] = rgb.map((channel) => {
          const value = channel / 255;
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const border = luminance(parse(getComputedStyle(field).borderTopColor));
      const paper = luminance(parse(getComputedStyle(field).backgroundColor));
      const [high, low] = border > paper ? [border, paper] : [paper, border];
      return (high + 0.05) / (low + 0.05);
    });
    expect(contrast, scheme).toBeGreaterThanOrEqual(3);
  }
});

test('introduces the author and links all three sites', async ({ page }) => {
  await page.goto('/');
  const about = page.locator('#about');
  await expect(about.getByText('写代码，也写字。相信复利，喜欢把复杂的事情做简单。')).toBeVisible();
  await expect(about).toContainText('用 Next.js 写，我还维护着一个 Astro 版本');
  await expect(about.locator('.about-principles li')).toHaveCount(3);
  for (const principle of ['保持好奇', '持续构建', '长期主义']) {
    await expect(about.getByRole('heading', { level: 3, name: principle })).toBeVisible();
  }

  const footer = page.getByRole('contentinfo');
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const links = width === 320 ? footer.locator('.footer-signature a') : footer.getByRole('link');
    const tops = await links.evaluateAll((items) =>
      items.map((item) => Math.round(item.getBoundingClientRect().top)),
    );
    expect(new Set(tops).size, `footer alignment at ${width}px`).toBe(1);
  }
  await expect(footer.getByRole('link', { name: '订阅' })).toHaveAttribute('href', '/subscribe/');
  await expect(footer.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    site.author.github,
  );
  const sites = footer.getByRole('navigation', { name: '站点导航' });
  await expect(sites.locator(':scope > *')).toHaveText([
    '数字花园 .com',
    '数字花园 .cn',
    'Luo Lab',
  ]);
  await expect(sites.locator('[aria-current=true]')).toHaveText('数字花园 .com');
  await expect(sites.getByRole('link', { name: '数字花园 .cn' })).toHaveAttribute(
    'href',
    site.author.site,
  );
  await expect(sites.getByRole('link', { name: 'Luo Lab' })).toHaveAttribute(
    'href',
    site.author.lab,
  );
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shortens decorative transitions but keeps them for the normal preference', async ({
    page,
  }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: /切换到/ });
    const duration = () =>
      toggle.evaluate((button) => Number.parseFloat(getComputedStyle(button).transitionDuration));
    expect(await duration()).toBeLessThan(0.05);
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect.poll(duration).toBeGreaterThan(0.05);
  });
});
