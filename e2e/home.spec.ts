import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const repos = [
  {
    id: 1,
    name: "personal-site",
    description: "个人网站",
    html_url: "https://github.com/luoshengming/personal-site",
    stargazers_count: 12,
    language: "TypeScript",
    updated_at: "2026-12-01T00:00:00Z",
    fork: false,
  },
];

test.beforeEach(async ({ page }) => {
  await page.route("https://api.github.com/**", (route) =>
    route.fulfill({
      json: repos,
      headers: { "access-control-allow-origin": "*" },
    }),
  );
});

test("renders the home page", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("has no automatically detectable accessibility violations", async ({
  page,
}) => {
  await page.goto("/");

  await expect(
    page.locator("#github").getByText("personal-site"),
  ).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});

test("opens the command palette from the header", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "打开命令面板" }).click();

  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByPlaceholder("搜索命令…")).toBeVisible();

  await page.getByText("跳到项目").click();
  await expect(page.locator("#work")).toBeInViewport();
});

test("shows a fallback when the GitHub API fails", async ({ page }) => {
  await page.route("https://api.github.com/**", (route) =>
    route.fulfill({ status: 500, body: "nope" }),
  );

  await page.goto("/");

  await expect(page.getByText("暂时没取到 GitHub 数据")).toBeVisible();
});
