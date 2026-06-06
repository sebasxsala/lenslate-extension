import { expect, test } from "@playwright/test";

test("popup sends START_SELECTION without requiring the real extension runtime", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const messages: unknown[] = [];

    Object.defineProperty(window, "__lenslateMessages", {
      value: messages,
      configurable: true,
    });

    Object.defineProperty(window, "chrome", {
      value: {
        tabs: {
          query: async () => [{ id: 42 }],
          sendMessage: async (_tabId: number, message: unknown) => {
            messages.push(message);
            return { ok: true, data: null };
          },
        },
      },
      configurable: true,
    });
  });

  await page.goto("/src/popup/index.html");
  await page.getByRole("button", { name: /translate selected area/i }).click();

  await expect(page.locator("#status")).toHaveText("Selection started.");
  await expect
    .poll(() => page.evaluate(() => window.__lenslateMessages))
    .toEqual([{ type: "START_SELECTION" }]);
});

test("popup explains preview mode when Chrome tabs API is unavailable", async ({ page }) => {
  await page.goto("/src/popup/index.html");

  await expect(page.locator("#status")).toContainText("Preview mode");
});
