import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const first = "/notes/2026-11-27-why-another-site/";
const second = "/notes/2026-11-27-building-luoshengming-cn/";
const series = "/notes/series/building-the-garden/";

test("follows the series in editorial order without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/notes/");
  await page.getByRole("link", { name: /阅读专栏/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("建站手记");
  await page.getByRole("link", { name: "从第一篇读起" }).click();
  await expect(page).toHaveURL(first);
  await page.getByRole("link", { name: /专栏下一篇/ }).click();
  await expect(page).toHaveURL(second);
  await page.getByRole("link", { name: /建站手记 · 第 2 篇/ }).click();
  await expect(page).toHaveURL(series);
  const feed = await page
    .getByRole("link", { name: "订阅专栏" })
    .evaluate((anchor: HTMLAnchorElement) => anchor.href);
  const entries = await page.request.get(feed);
  expect(entries.ok()).toBe(true);
  const urls = await page.evaluate(
    (xml) => {
      const doc = new DOMParser().parseFromString(xml, "application/xml");
      return [...doc.querySelectorAll("item > link")].map(
        (link) => new URL(link.textContent ?? "").pathname,
      );
    },
    await entries.text(),
  );
  expect(urls).toEqual([second, first]);
  await context.close();
});

test("saves notes from either surface and syncs the list between tabs", async ({
  context,
  page,
}) => {
  await page.goto("/notes/#saved");
  const all = page.getByRole("button", { name: /^全部笔记/ });
  const saved = page.getByRole("button", { name: /^稍后读 \d+$/ });
  await expect(
    page.getByRole("heading", { name: "还没有收藏的笔记" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "浏览全部笔记" }).click();
  await expect(all).toBeFocused();
  const row = page
    .locator("[data-note-row]")
    .filter({ has: page.locator(`a[href="${first}"]`) });
  await row.getByRole("button").click();
  await saved.click();
  await expect(page.locator("[data-note-row]:visible")).toHaveCount(1);
  await page.reload();
  await expect(row.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  const article = await context.newPage();
  await article.goto(first);
  const toggle = article.getByRole("button", { name: "稍后读", exact: true });
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect(saved).toHaveText(/稍后读\s*0/);
  await expect(row).toBeHidden();
  await toggle.click();
  await row.getByRole("button").click();
  await expect(saved).toBeFocused();
  await all.click();
  await page.goBack();
  await expect(saved).toHaveAttribute("aria-pressed", "true");
});

test("keeps article type size on the next chapter and shares the canonical URL", async ({
  page,
  context,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "share", { value: undefined }),
  );
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(first);
  const size = page.locator("[data-font-picker] summary");
  await size.click();
  await page.getByRole("radio", { name: "特大字号" }).check();
  await expect(size).toBeFocused();
  await expect(page.getByRole("radio", { name: "特大字号" })).toBeHidden();
  await expect(page.locator("article .prose")).toHaveCSS("font-size", "20.8px");
  await page.getByRole("link", { name: /专栏下一篇/ }).click();
  await expect(size).toContainText("特大字号");
  await size.click();
  await expect(page.getByRole("radio", { name: "特大字号" })).toBeChecked();
  await page.getByRole("button", { name: "分享" }).click();
  await expect(page.getByText("文章链接已复制。")).toBeVisible();
  const url = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url);
});

test("restores the saved type size when the page is shown again", async ({
  page,
}) => {
  await page.goto(first);
  const size = page.locator("[data-font-picker] summary");
  await size.click();
  await page.getByRole("radio", { name: "大字号", exact: true }).check();
  await expect(page.locator("article .prose")).toHaveCSS("font-size", "18.4px");

  await page.evaluate(() => {
    const key = Object.keys(localStorage).find((entry) =>
      entry.endsWith("/font-size"),
    );
    if (key) localStorage.setItem(key, "extra");
    window.dispatchEvent(
      new PageTransitionEvent("pageshow", { persisted: true }),
    );
  });

  await expect(size).toContainText("特大字号");
  await expect(page.locator("article .prose")).toHaveCSS("font-size", "20.8px");
});

test("honors a canceled system share and offers a selectable link when copying fails", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: (data: ShareData) => {
        document.documentElement.dataset.shared = data.url;
        return Promise.reject(new DOMException("Dismissed", "AbortError"));
      },
    });
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.goto(first);
  const share = page.getByRole("button", { name: "分享" });
  await share.click();
  const url = await page
    .locator('link[rel="canonical"]')
    .evaluate((link: HTMLLinkElement) => link.href);
  await expect(page.locator("html")).toHaveAttribute("data-shared", url);
  await expect(
    page.getByRole("textbox", { name: "文章分享链接" }),
  ).toBeHidden();
  await page.evaluate(() =>
    Object.defineProperty(navigator, "share", { value: undefined }),
  );
  await share.click();
  const link = page.getByRole("textbox", { name: "文章分享链接" });
  await expect(link).toBeFocused();
  await expect(link).toHaveValue(url);
});

test("keeps reading and size controls usable when storage is denied", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Denied", "SecurityError");
      },
    }),
  );
  await page.goto(first);
  await page.getByRole("button", { name: "稍后读", exact: true }).click();
  await expect(page.getByText("当前浏览器无法保存阅读清单。")).toBeVisible();
  const size = page.locator("[data-font-picker] summary");
  await size.focus();
  await size.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radio", { name: "标准字号" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("article .prose")).toHaveCSS("font-size", "18.4px");
  await page.keyboard.press("Escape");
  await expect(size).toBeFocused();
  await expect(size).toContainText("大字号");
});

test("opens the saved list from an article and reopens its text offline", async ({
  context,
  page,
}) => {
  await page.goto(first);
  await expect
    .poll(
      () => page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
      { timeout: 15000 },
    )
    .toBe(true);
  await page.getByRole("button", { name: "稍后读", exact: true }).click();
  await page.getByRole("link", { name: "查看清单" }).click();
  await expect(page).toHaveURL("/notes/#saved");
  await context.setOffline(true);
  await page.reload();
  const saved = page.locator("[data-note-row]:visible");
  await expect(saved).toHaveCount(1);
  await saved.getByRole("link").click();
  await expect(page).toHaveURL(first);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "为什么给个人站再搭一套 Astro",
  );
});

test.describe("font picker on a narrow touch screen", () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 740 } });

  test("applies a tapped size and dismisses on a tap outside", async ({
    page,
  }) => {
    await page.goto(first);
    const trigger = page.locator("[data-font-picker] summary");
    const large = page.getByRole("radio", { name: "大字号", exact: true });
    await trigger.tap();
    await expect(large).toBeInViewport({ ratio: 1 });
    await large.tap();
    await expect(page.locator("article .prose")).toHaveCSS(
      "font-size",
      "18.4px",
    );
    await expect(large).toBeHidden();
    await trigger.tap();
    await expect(large).toBeChecked();
    await page.getByRole("heading", { level: 1 }).tap();
    await expect(large).toBeHidden();
  });
});

for (const path of ["/notes/", series]) {
  test(`${path} is accessible at phone width`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(path);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.offsetWidth,
      ),
    ).toBe(0);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}
