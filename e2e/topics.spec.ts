import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("browses a topic directly from the archive and returns to the complete directory", async ({
  page,
}) => {
  await page.goto("/notes/");
  await expect(
    page.getByRole("banner").getByRole("link", { name: "标签" }),
  ).toHaveCount(0);
  const entry = page
    .getByRole("navigation", { name: "笔记主题" })
    .getByRole("list")
    .getByRole("link")
    .first();
  const name = (await entry.textContent())?.trim() ?? "";
  await entry.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  await expect(page.getByRole("link", { name: /^阅读笔记：.+/ })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("link", { name: "全部主题", exact: true }).click();
  await expect(page).toHaveURL(/\/search\/#topics$/);
  await expect(
    page.getByRole("heading", { name: "浏览主题" }),
  ).toBeInViewport();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test.describe("static topic discovery", () => {
  test.use({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 740 },
    colorScheme: "dark",
  });

  test("preserves old bookmarks and opens a Chinese topic with scripts disabled", async ({
    page,
  }) => {
    await page.goto("/tags/");
    await expect(page).toHaveURL(/\/search\/#topics$/);
    const directory = page.getByRole("region", { name: "浏览主题" });
    const topic = directory
      .getByRole("list")
      .getByRole("link", { name: /^[\p{Script=Han}]/u })
      .first();
    const destination = await topic.evaluate(
      (link: HTMLAnchorElement) => link.href,
    );
    await topic.click();
    await expect(page).toHaveURL(destination);
    const lead = page.getByRole("article").getByRole("link");
    const title =
      (
        await page
          .getByRole("article")
          .getByRole("heading", { level: 2 })
          .textContent()
      )?.trim() ?? "";
    await lead.click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  });

  test("opens a matching project from a project topic without scripts", async ({
    page,
  }) => {
    await page.goto("/projects/");
    const topic = page
      .getByRole("navigation", { name: "项目主题" })
      .getByRole("list")
      .getByRole("link")
      .first();
    const name = (await topic.textContent())?.trim() ?? "";
    await topic.click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    const project = page.locator('main a[href^="/projects/"]').first();
    await project.click();
    const tags = await page
      .locator('meta[property="article:tag"]')
      .evaluateAll((tags) => tags.map((tag) => tag.getAttribute("content")));
    expect(tags).toContain(name);
  });
});
