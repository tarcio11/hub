import { test, expect } from "@playwright/test";

/**
 * 404 Not Found — e2e tests
 *
 * The not-found page is triggered by navigating to any unknown route.
 * It renders a full-page centered layout (fixed overlay) with a stagger
 * entrance animation, an accessible h1, a decorative aria-hidden "404"
 * code, a description, and a primary CTA linking back to /.
 */

test.describe("404 Not Found", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/rota-que-nao-existe-404-test");
  });

  // 1. Page renders with correct document title
  test('document title includes "Página não encontrada" and "Team Hub"', async ({
    page,
  }) => {
    await expect(page).toHaveTitle(/Página não encontrada/);
    await expect(page).toHaveTitle(/Team Hub/);
  });

  // 2. Accessible h1 heading is visible
  test("shows h1 with accessible heading text", async ({ page }) => {
    const heading = page.getByRole("heading", {
      name: "Página não encontrada",
      level: 1,
    });
    await expect(heading).toBeVisible();
  });

  // 3. "404" code is visible on screen
  test('displays the "404" code visually', async ({ page }) => {
    // The 404 text is in a <p aria-hidden="true"> — use locator to find it
    await expect(page.locator('p[aria-hidden="true"]')).toContainText("404");
    await expect(page.locator('p[aria-hidden="true"]')).toBeVisible();
  });

  // 4. "404" code is excluded from the accessibility tree (decorative)
  test("404 code is aria-hidden", async ({ page }) => {
    await expect(page.locator('p[aria-hidden="true"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  // 5. Description text is visible
  test("shows description text", async ({ page }) => {
    await expect(
      page.getByText("A página que você procura não existe ou foi movida."),
    ).toBeVisible();
  });

  // 6. CTA "Voltar ao Hub" is present and navigates to /
  test('CTA "Voltar ao Hub" navigates to home page', async ({ page }) => {
    const cta = page.getByRole("link", { name: "Voltar ao Hub" });
    await expect(cta).toBeVisible();
    await cta.click();
    await expect(page).toHaveURL("/");
  });

  // 7. CTA has correct href attribute
  test("CTA href points to /", async ({ page }) => {
    await expect(
      page.getByRole("link", { name: "Voltar ao Hub" }),
    ).toHaveAttribute("href", "/");
  });

  // 8. Keyboard accessibility — CTA can be focused and activated via Enter
  test("CTA is focusable and activatable via keyboard", async ({ page }) => {
    const cta = page.getByRole("link", { name: "Voltar ao Hub" });

    // Focus the CTA directly
    await cta.focus();
    await expect(cta).toBeFocused();

    // Activate with Enter key
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/");
  });
});
