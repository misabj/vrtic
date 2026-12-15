import { expect, test, type Page } from "@playwright/test";

const email = process.env.ADMIN_EMAIL ?? "";
const password = process.env.ADMIN_PASSWORD ?? "";

async function login(page: Page) {
  await page.goto("/admin/prijava");
  await page.getByLabel(/e-?mail/i).fill(email);
  await page.getByLabel("Lozinka").fill(password);
  await page.getByRole("button", { name: /prijav/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test.describe("admin", () => {
  test.skip(!email || !password, "ADMIN_EMAIL and ADMIN_PASSWORD are not set");

  test("redirects to login when signed out", async ({ page }) => {
    await page.goto("/admin/vesti");
    await expect(page).toHaveURL(/\/admin\/prijava/);
  });

  test("rejects a wrong password", async ({ page }) => {
    await page.goto("/admin/prijava");
    await page.getByLabel(/e-?mail/i).fill(email);
    await page.getByLabel("Lozinka").fill("pogresna-lozinka");
    await page.getByRole("button", { name: /prijav/i }).click();
    await expect(page.getByRole("alert").filter({ hasText: /\S/ })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/prijava/);
  });

  test("creates, publishes and deletes a news post", async ({ page }) => {
    const title = `E2E vest ${Date.now()}`;
    await login(page);
    await page.goto("/admin/vesti/nova");
    await page.getByLabel("Naslov").fill(title);
    await page.getByLabel("Kratak opis").fill("Kratak opis test vesti.");
    await page.locator(".ProseMirror").fill("Tekst test vesti.");
    await page.getByLabel("Objavljeno").check();
    await page.getByRole("button", { name: "Sačuvaj vest" }).click();
    await expect(page.getByText("Vest je napravljena.")).toBeVisible();

    await page.goto("/vesti");
    await expect(page.getByText(title)).toBeVisible();

    await page.goto("/admin/vesti");
    await page.getByRole("link", { name: title }).click();
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Obriši" }).click();
    await expect(page).toHaveURL(/\/admin\/vesti$/);
    await page.goto("/vesti");
    await expect(page.getByText(title)).toHaveCount(0);
  });

  test("saves the daily schedule", async ({ page }) => {
    await login(page);
    await page.goto("/admin/raspored");
    await page.getByRole("button", { name: "Sačuvaj raspored" }).click();
    await expect(page.getByRole("status")).toHaveText("Dnevni raspored je sačuvan.");
  });
});
