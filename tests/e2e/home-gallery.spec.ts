import { expect, test } from "@playwright/test";

test("home gallery photos open their album", async ({ page }) => {
  await page.goto("/");
  const tile = page.locator('section[aria-labelledby="galerija"] a[href^="/galerija/"]').first();
  const href = await tile.getAttribute("href");
  await tile.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  // Next keeps the previous page mounted but hidden (for instant "back"), so only check the visible heading.
  await expect(page.locator("h1:visible")).toHaveCount(1);
  await expect(page.locator("h1:visible")).not.toHaveText(/Vrtić u kući/);
});
