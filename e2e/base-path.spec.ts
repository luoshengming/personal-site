import { expect, test } from "@playwright/test";

const prefix = (process.env.NEXT_PUBLIC_BASE_PATH ?? "")
  .trim()
  .replace(/\/+$/, "");

test.skip(!prefix, "runs only when NEXT_PUBLIC_BASE_PATH is configured");

const path = (value: string) => `${prefix}${value}`;

test("serves every page and static asset under the configured base path", async ({
  page,
}) => {
  const failures: string[] = [];
  const siteOrigin = new URL(
    test.info().project.use.baseURL ?? "http://localhost",
  ).origin;
  page.on("response", (response) => {
    const url = new URL(response.url());
    if (url.origin !== siteOrigin) return;
    if (
      url.pathname !== `${prefix}/` &&
      !url.pathname.startsWith(`${prefix}/`)
    ) {
      failures.push(`outside base path: ${url.pathname}`);
      return;
    }
    if (response.status() >= 400 && !url.pathname.endsWith("/404.html")) {
      failures.push(`${response.status()} ${url.pathname}`);
    }
  });

  await page.goto(path("/"));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        getComputedStyle(document.body).backgroundColor !== "rgba(0, 0, 0, 0)",
    ),
  ).toBe(true);
  await page.evaluate(() => document.fonts.ready);

  const manifest = await page
    .locator('link[rel="manifest"]')
    .getAttribute("href");
  expect(manifest).toBe(path("/manifest.webmanifest"));
  expect((await page.request.get(path("/manifest.webmanifest"))).ok()).toBe(
    true,
  );
  expect((await page.request.get(path("/pagefind/pagefind.js"))).ok()).toBe(
    true,
  );

  await page.goto(path("/notes/2026-11-27-why-another-site/"));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".reader-art img")).toBeVisible();

  await page.goto(path("/search/?q=复利"));
  const results = page.getByRole("list", { name: "匹配内容" });
  await expect(
    results.getByRole("link", { name: "最近读到的三件事" }),
  ).toBeVisible();
  const thumbnail = results
    .locator("li")
    .filter({ has: page.getByRole("link", { name: "最近读到的三件事" }) })
    .locator(".hit-image");
  await expect(thumbnail).toBeVisible();
  await expect
    .poll(() =>
      thumbnail.evaluate((node: HTMLImageElement) => node.naturalWidth),
    )
    .toBeGreaterThan(0);
  expect(
    await thumbnail.evaluate(
      (node: HTMLImageElement) => new URL(node.src).pathname,
    ),
  ).toBe(path("/media/covers/reading-window-1024.webp"));

  await results.locator("li").first().getByRole("link").first().click();
  await expect
    .poll(() => new URL(page.url()).pathname.startsWith(path("/")))
    .toBe(true);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  expect(failures).toEqual([]);
});

test("registers the service worker in the base scope and reopens an article offline", async ({
  page,
  context,
}) => {
  await page.goto(path("/"));
  await expect
    .poll(
      () => page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
      { timeout: 15000 },
    )
    .toBe(true);
  const scriptUrl = await page.evaluate(
    () => navigator.serviceWorker.controller?.scriptURL ?? "",
  );
  expect(new URL(scriptUrl).pathname).toBe(path("/sw.js"));

  await page.goto(path("/notes/2026-11-27-why-another-site/"));
  await context.setOffline(true);
  await page.reload();
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "为什么给个人站再搭一套 Astro",
    }),
  ).toBeVisible();
  await page.goto(path("/unknown-offline-page/"));
  await expect(page.getByRole("heading", { name: "找不到这页" })).toBeVisible();
});
