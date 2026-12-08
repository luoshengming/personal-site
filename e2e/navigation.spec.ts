import { expect, test } from "@playwright/test";

test.use({
  // Headless Chromium normally hides the desktop scrollbar.
  launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] },
  viewport: { width: 1440, height: 950 },
});

test("retains valid shared and folder URLs after the service worker takes control", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect
    .poll(
      () => page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
      { timeout: 15000 },
    )
    .toBe(true);
  await page.goto("/subscribe/?source=rss");
  await expect(
    page.getByRole("heading", { name: "订阅数字花园" }),
  ).toBeVisible();
  const missing = await page.goto("/missing-page-for-navigation-test/");
  expect(missing?.status()).toBe(404);
  await context.setOffline(true);
  await page.goto("/notes?ref=feed");
  await expect(page.getByRole("heading", { name: "笔记档案" })).toBeVisible();
  await page.goto("/unknown-offline-page/");
  await expect(page.getByRole("heading", { name: "找不到这页" })).toBeVisible();
});

test("keeps the masthead in place when switching between long and short pages", async ({
  page,
}) => {
  const nav = page.getByRole("navigation", { name: "主导航", exact: true });
  const controls = page
    .getByRole("banner")
    .locator("a:visible, button:visible");
  const positions = async () => {
    await page.evaluate(() => document.fonts.ready);
    return controls.evaluateAll((items) =>
      items.map((item) => {
        const { x, y } = item.getBoundingClientRect();
        return { x, y };
      }),
    );
  };

  await page.goto("/projects/");
  // Keep the same long/short contrast as both collections grow.
  const height = await page.evaluate(
    () => document.documentElement.scrollHeight + 50,
  );
  await page.setViewportSize({ width: 1440, height });
  const shortPage = await positions();
  await nav.getByRole("link", { name: "笔记" }).click();
  await expect(nav.getByRole("link", { name: "笔记" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.addStyleTag({ content: "main { min-height: 110vh; }" });
  expect(await positions()).toEqual(shortPage);

  await nav.getByRole("link", { name: "项目" }).click();
  await expect(nav.getByRole("link", { name: "项目" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(await positions()).toEqual(shortPage);
});
