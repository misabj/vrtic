import { expect, test } from "@playwright/test";

const email = process.env.ADMIN_EMAIL ?? "";
const password = process.env.ADMIN_PASSWORD ?? "";

test("header and footer show login, then admin + logout when signed in", async ({ page }) => {
  test.skip(!email || !password, "ADMIN_EMAIL and ADMIN_PASSWORD are not set");
  await page.goto("/");
  const footer = page.locator("footer");
  const header = page.locator("header");
  await expect(header.getByRole("link", { name: "Prijava za administraciju" })).toHaveAttribute("href", "/admin/prijava");
  await expect(footer.getByRole("link", { name: "Prijava" })).toHaveAttribute("href", "/admin/prijava");
  await page.goto("/admin/prijava");
  await page.getByLabel(/e-?mail/i).fill(email);
  await page.getByLabel("Lozinka").fill(password);
  await page.getByRole("button", { name: /prijav/i }).click();
  await expect(page).toHaveURL(/\/admin$/);

  await page.goto("/");
  const session = await page.evaluate(() => fetch("/api/session").then((r) => r.json()));
  expect(session).toEqual({ signedIn: true });
  await expect(footer.getByRole("link", { name: "Administracija" })).toBeVisible();
  await expect(header.getByRole("link", { name: "Administracija" })).toHaveAttribute("href", "/admin");
  await footer.getByRole("button", { name: "Odjava" }).click();
  await expect(page).toHaveURL(/\/admin\/prijava/);

  await page.goto("/");
  await expect(footer.getByRole("link", { name: "Prijava" })).toBeVisible();
});
