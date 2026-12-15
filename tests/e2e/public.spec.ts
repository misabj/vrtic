import { expect, test } from "@playwright/test";

const pages = [
  ["/", /vrtić/i],
  ["/o-nama", /O nama/],
  ["/program", /Program/],
  ["/cene", /Cene/],
  ["/upis", /Upis/],
  ["/galerija", /Galerija/],
  ["/vesti", /Vesti/],
  ["/kontakt", /Kontakt/],
] as const;

for (const [path, heading] of pages) {
  test(`${path} renders`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(heading);
    expect(errors).toEqual([]);
  });
}

test("mobile menu opens and navigates", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/");
  await page.getByRole("button", { name: /meni/i }).click();
  await page.getByRole("link", { name: "Kontakt" }).last().click();
  await expect(page).toHaveURL(/\/kontakt$/);
});

test("unknown page shows 404", async ({ page }) => {
  const response = await page.goto("/ne-postoji");
  expect(response?.status()).toBe(404);
});

test("contact form validates required fields", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop only");
  await page.goto("/kontakt");
  const form = page.locator("form").filter({ has: page.getByRole("button", { name: /pošalji/i }) }).last();
  await form.getByRole("button", { name: /pošalji/i }).click();
  await expect(form.getByRole("alert").first()).toBeVisible();
});
