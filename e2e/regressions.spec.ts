import { expect, test } from "@playwright/test";

test("keeps the 404 page free of inherited canonical and contradictory robots", async ({
  page,
}) => {
  const response = await page.goto("/missing-page-for-404-test/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "找不到这页",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  const robots = await page
    .locator('meta[name="robots"]')
    .evaluateAll((metas) =>
      metas.map((meta) => meta.getAttribute("content") ?? ""),
    );
  expect(robots.length).toBeGreaterThan(0);
  for (const value of robots) expect(value).toContain("noindex");
  for (const value of robots) expect(value).not.toContain("index, follow");
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    /\/404\.html$/,
  );
});

test("keeps the body readable when the framework scripts fail to load", async ({
  page,
}) => {
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByText("写代码，也写字。相信复利，喜欢把复杂的事情做简单。"),
  ).toBeVisible();
  await expect(page.locator(".feature-art img")).toBeVisible();

  await page.goto("/notes/2026-11-27-why-another-site/");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "为什么给个人站再搭一套 Astro",
    }),
  ).toBeVisible();
  await expect(page.locator("[data-reading-content] p").first()).toBeVisible();
});

test("keeps dark-mode body and muted text above the contrast floor", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/notes/2026-11-27-why-another-site/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  const contrast = (selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((element) => {
        const parse = (value: string) => {
          const canvas = document.createElement("canvas");
          canvas.width = 1;
          canvas.height = 1;
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Missing canvas context");
          context.fillStyle = value;
          context.fillRect(0, 0, 1, 1);
          return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
        };
        const luminance = (rgb: number[]) => {
          const [r, g, b] = rgb.map((channel) => {
            const value = channel / 255;
            return value <= 0.04045
              ? value / 12.92
              : ((value + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const foreground = luminance(parse(getComputedStyle(element).color));
        const background = luminance(
          parse(getComputedStyle(document.body).backgroundColor),
        );
        const [high, low] =
          foreground > background
            ? [foreground, background]
            : [background, foreground];
        return (high + 0.05) / (low + 0.05);
      });

  expect(await contrast("h1")).toBeGreaterThanOrEqual(4.5);
  expect(await contrast(".reader-deck")).toBeGreaterThanOrEqual(4.5);
  expect(
    await contrast(".reader-head [data-pagefind-ignore]"),
  ).toBeGreaterThanOrEqual(4.5);
  expect(await contrast("article .prose p")).toBeGreaterThanOrEqual(4.5);
});
