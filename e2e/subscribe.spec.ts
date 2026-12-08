import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("copies a public feed address from the archive and exposes valid RSS", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/notes/");
  await page.getByRole("link", { name: "订阅 RSS" }).click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  const field = page.getByRole("textbox", { name: "全部笔记的订阅地址" });
  const address = await field.inputValue();
  expect(address).toBe(
    await page.locator('link[type="application/rss+xml"]').getAttribute("href"),
  );
  await page.getByRole("button", { name: "复制地址，全部笔记" }).click();
  await expect(page.getByText("订阅地址已复制。")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    address,
  );
  const url = await page
    .getByRole("link", { name: "打开 RSS，全部笔记" })
    .getAttribute("href");
  expect(await (await page.request.get(url ?? "")).text()).toContain("<rss");
});

test("selects the feed URL when the clipboard is unavailable", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await page.goto("/subscribe/");
  await page.getByRole("button", { name: "复制地址，全部笔记" }).click();
  const field = page.getByRole("textbox", { name: "全部笔记的订阅地址" });
  await expect(field).toBeFocused();
  expect(
    await field.evaluate(
      (input: HTMLInputElement) =>
        input.selectionEnd === input.value.length && input.selectionStart === 0,
    ),
  ).toBe(true);
});
