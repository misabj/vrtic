import { expect, test, type Page } from "@playwright/test";

const email = process.env.ADMIN_EMAIL ?? "";
const password = process.env.ADMIN_PASSWORD ?? "";
const tempEmail = "privremeni-test@malavisnja.com";

async function login(page: Page, address: string) {
  await page.goto("/admin/prijava");
  await page.getByLabel(/e-?mail/i).fill(address);
  await page.getByLabel("Lozinka").fill(password);
  await page.getByRole("button", { name: /prijav/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

async function changeEmail(page: Page, to: string, current: string) {
  await page.goto("/admin/nalog");
  const form = page.locator("form").filter({ has: page.getByRole("heading", { name: "E-mail za prijavu" }) });
  await form.getByLabel("Nova e-mail adresa").fill(to);
  await form.getByLabel("Trenutna lozinka").fill(current);
  await form.getByRole("button", { name: "Promeni e-mail" }).click();
  return form;
}

test("admin changes the sign-in e-mail (current password required)", async ({ page }) => {
  test.skip(!email || !password, "ADMIN_EMAIL and ADMIN_PASSWORD are not set");
  await login(page, email);

  const rejected = await changeEmail(page, tempEmail, "pogresna-lozinka");
  await expect(rejected.getByText("Trenutna lozinka nije tačna.")).toBeVisible();

  const accepted = await changeEmail(page, tempEmail, password);
  await expect(accepted.getByText(`E-mail za prijavu je sada ${tempEmail}.`)).toBeVisible();

  // Sign in again with the new address, then restore the original one.
  await page.context().clearCookies();
  await login(page, tempEmail);
  const restored = await changeEmail(page, email, password);
  await expect(restored.getByText(`E-mail za prijavu je sada ${email.toLowerCase()}.`)).toBeVisible();
});
