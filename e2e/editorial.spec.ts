import { expect, test } from "@playwright/test";

const note = "notes/2026-11-27-building-luoshengming-cn/";
const deepHeading = "2. basePath 与自定义域名";
test.use({ reducedMotion: "reduce" });

test("keeps article attribution, metadata and the linked project available to readers", async ({
  page,
}) => {
  await page.goto(note);
  const article = page.getByRole("article");
  await expect(article.locator('a[rel="author"]')).toHaveText("luoshengming");
  await expect(article.getByText(/发布于/)).toContainText("2026.11.27");
  await expect(article).toHaveAttribute("data-pagefind-filter", "kind:note");
  await expect(article.locator('[data-pagefind-meta="title"]')).toHaveText(
    "从 0 到 1 搭建 luoshengming.cn",
  );
  await expect(
    article.locator('[data-pagefind-meta="description"]'),
  ).toHaveText(
    (await page.locator('meta[name="description"]').getAttribute("content")) ??
      "",
  );
  const project = article.getByRole("link", { name: "数字花园", exact: true });
  await project.click();
  await expect(page).toHaveURL(/\/projects\/astro-garden\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("数字花园");
  await expect(page.getByRole("article")).toHaveAttribute(
    "data-pagefind-filter",
    "kind:project",
  );
});

test("aligns the article with its header and exposes the desktop outline immediately", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1171, height: 750 });
  await page.goto("/notes/2026-11-27-why-another-site/");
  const outline = page.getByRole("navigation", { name: "目录", exact: true });
  const link = outline.getByRole("link", { name: "两种构建方式" });
  await expect(link).toBeVisible();
  await expect(page.locator("details.mobile-toc")).toBeHidden();
  const text = await page.locator("[data-reading-content]").boundingBox();
  const header = await page.locator(".reader-head").boundingBox();
  const rail = await outline.boundingBox();
  if (!text || !header || !rail)
    throw new Error("Missing desktop article layout");
  expect(Math.abs(text.x - header.x)).toBeLessThanOrEqual(1);
  expect(
    Math.abs(rail.x + rail.width - header.x - header.width),
  ).toBeLessThanOrEqual(1);
  expect(text.width).toBeGreaterThan(768);
  expect(rail.x - text.x - text.width).toBeLessThanOrEqual(56);
  await link.press("Enter");
  await expect(page.locator("article :target")).toHaveText("两种构建方式");
});

test("keeps the long article outline close to the actual text column", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(note);
  const prose = page.locator("[data-reading-content]");
  const outline = page.getByRole("navigation", { name: "目录", exact: true });
  const text = await prose.boundingBox();
  const rail = await outline.boundingBox();
  if (!text || !rail) throw new Error("Missing desktop reading columns");
  const gap = rail.x - text.x - text.width;
  expect(gap).toBeGreaterThanOrEqual(24);
  expect(gap).toBeLessThanOrEqual(56);
});

test("follows native fragments by keyboard and tracks subsequent scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 840 });
  await page.goto(note);
  const toc = page.getByRole("navigation", { name: "目录", exact: true });
  const link = toc.getByRole("link", { name: deepHeading, exact: true });
  await link.focus();
  await link.press("Enter");
  await expect(page.locator("article :target")).toHaveText(deepHeading);
  await expect(link).toHaveAttribute("aria-current", "location");
  const atHeading = page.url();
  const result = page.getByRole("heading", {
    name: "测量结果（历史基线）",
    exact: true,
  });
  await result.evaluate((heading) => heading.scrollIntoView());
  await expect(toc.locator('[aria-current="location"]')).toHaveText(
    "测量结果（历史基线）",
  );
  expect(page.url()).toBe(atHeading);
});

test("opens the current mobile section, closes on Escape and follows another heading", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto(note);
  await page
    .getByRole("heading", { name: deepHeading, exact: true })
    .evaluate((heading) => heading.scrollIntoView());
  const menu = page.locator("details.mobile-toc");
  const summary = menu.locator("summary");
  await expect(summary).toContainText(deepHeading);
  await summary.click();
  const current = menu.getByRole("link", { name: deepHeading, exact: true });
  await expect(current).toHaveAttribute("aria-current", "location");
  await current.focus();
  await current.press("Escape");
  await expect(summary).toBeFocused();
  await summary.press("Enter");
  await menu
    .getByRole("link", { name: "测量结果（历史基线）", exact: true })
    .click();
  await expect(menu).not.toHaveAttribute("open");
  await expect(page.locator("article :target")).toHaveText(
    "测量结果（历史基线）",
  );
  await expect(summary).toContainText("测量结果（历史基线）");
});

test.describe("static article navigation", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 700 } });
  test("scrolls a wide code sample with the keyboard before any scripts run", async ({
    page,
  }) => {
    await page.goto(note);
    const samples = page.locator("article pre");
    const wide = await samples.evaluateAll((blocks) =>
      blocks.findIndex((block) => block.scrollWidth > block.clientWidth),
    );
    expect(wide).toBeGreaterThanOrEqual(0);
    const sample = samples.nth(wide);
    await expect(sample).toHaveAttribute("tabindex", "0");
    await sample.focus();
    await sample.press("ArrowRight");
    await expect
      .poll(() => sample.evaluate((pre) => pre.scrollLeft))
      .toBeGreaterThan(0);
  });
  test("opens a section directly with the native mobile disclosure", async ({
    page,
  }) => {
    await page.goto(note);
    const menu = page.locator("details.mobile-toc");
    await menu.locator("summary").press("Enter");
    await menu
      .getByRole("link", { name: deepHeading, exact: true })
      .press("Enter");
    await expect(page.locator("article :target")).toHaveText(deepHeading);
    await page.reload();
    await expect(page.locator("article :target")).toHaveText(deepHeading);
  });
});
