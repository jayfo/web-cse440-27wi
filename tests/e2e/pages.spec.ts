import { test, expect } from "@playwright/test";

test("home page renders with a title", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/.+/);
});
