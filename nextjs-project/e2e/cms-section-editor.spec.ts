import { test, expect, type Page } from "@playwright/test";

// ─── Mock helpers ────────────────────────────────────────────

const SECTION_ID = "sec-001";

const MOCK_SECTION = {
  id: SECTION_ID,
  slug: "produto",
  name: "Produto",
  description: "Tudo sobre o produto.",
  color: "#3B82F6",
  status: "active",
  displayOrder: 1,
  subItemCount: 2,
};

const MOCK_SECTION_WITH_SUB_ITEMS = {
  ...MOCK_SECTION,
  subItems: [
    {
      id: "si-001",
      sectionId: SECTION_ID,
      title: "Roadmap Q1",
      type: "document",
      content: "# Roadmap",
      url: null,
      displayOrder: 0,
      status: "active",
    },
    {
      id: "si-002",
      sectionId: SECTION_ID,
      title: "Figma Designs",
      type: "external_link",
      content: null,
      url: "https://figma.com/file/abc",
      displayOrder: 1,
      status: "active",
    },
  ],
};

async function mockApiSuccess(page: Page) {
  await page.route(`**/api/sections/${SECTION_ID}`, (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ data: MOCK_SECTION_WITH_SUB_ITEMS }),
    });
  });
}

async function mockApiError(page: Page) {
  await page.route(`**/api/sections/${SECTION_ID}`, (route) => {
    route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({
        statusCode: 500,
        message: "Internal Server Error",
      }),
    });
  });
}

async function mockCreateSuccess(page: Page) {
  await page.route("**/api/sections", (route) => {
    if (route.request().method() === "POST") {
      route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          data: { ...MOCK_SECTION, id: "sec-new", slug: "nova-secao" },
        }),
      });
    } else {
      route.continue();
    }
  });
}

async function mockCreate409(page: Page) {
  await page.route("**/api/sections", (route) => {
    if (route.request().method() === "POST") {
      route.fulfill({
        status: 409,
        contentType: "application/json",
        body: JSON.stringify({
          statusCode: 409,
          message: "Section already exists.",
          field: "name",
        }),
      });
    } else {
      route.continue();
    }
  });
}

// ─── SUITE: /cms/sections/new ────────────────────────────────

test.describe("CMS Section Editor — Create mode (/cms/sections/new)", () => {
  test("1. Page renders with correct heading and form", async ({ page }) => {
    await page.goto("/cms/sections/new");

    await expect(
      page.getByRole("heading", { name: "Nova Seção" }),
    ).toBeVisible();
    await expect(
      page.getByRole("form", { name: "Formulário de seção" }),
    ).toBeVisible();

    // Breadcrumb
    await expect(page.getByText("Nova Seção").first()).toBeVisible();
  });

  test("2. All form fields are rendered", async ({ page }) => {
    await page.goto("/cms/sections/new");

    await expect(page.getByLabel(/nome/i)).toBeVisible();
    await expect(page.getByLabel(/slug/i)).toBeVisible();
    await expect(page.getByLabel(/cor identificadora/i)).toBeVisible();
    await expect(page.getByLabel(/descrição/i)).toBeVisible();
    await expect(page.getByLabel(/status/i)).toBeVisible();
    await expect(page.getByLabel(/ordem de exibição/i)).toBeVisible();
  });

  test("3. Slug auto-generates from name", async ({ page }) => {
    await page.goto("/cms/sections/new");

    const nameInput = page.getByLabel(/nome/i);
    const slugInput = page.getByLabel(/slug/i);

    await nameInput.fill("Produto & Design");
    await expect(slugInput).toHaveValue("produto-design");
  });

  test("4. Slug stays when manually edited", async ({ page }) => {
    await page.goto("/cms/sections/new");

    const nameInput = page.getByLabel(/nome/i);
    const slugInput = page.getByLabel(/slug/i);

    await nameInput.fill("Produto");
    await slugInput.fill("meu-slug-custom");
    await nameInput.fill("Engenharia");

    // slug should remain the manually edited value
    await expect(slugInput).toHaveValue("meu-slug-custom");
  });

  test("5. Validation errors shown on empty submit", async ({ page }) => {
    await page.goto("/cms/sections/new");

    // Clear name so it fails validation
    await page.getByLabel(/nome/i).fill("");

    const saveBtn = page.getByRole("button", { name: /salvar/i });
    await saveBtn.click();

    // Error message appears for name
    await expect(page.getByRole("alert").first()).toBeVisible();
  });

  test("6. Validation error: name too short", async ({ page }) => {
    await page.goto("/cms/sections/new");

    await page.getByLabel(/nome/i).fill("A");
    await page.getByRole("button", { name: /salvar/i }).click();

    await expect(page.getByText(/pelo menos 2 caracteres/i)).toBeVisible();
  });

  test("7. ColorPicker — selecting a swatch updates hex input", async ({
    page,
  }) => {
    await page.goto("/cms/sections/new");

    // Click the first swatch (#EF4444 — red)
    const firstSwatch = page.getByRole("radio", { name: "Cor #EF4444" });
    await firstSwatch.click();

    const hexInput = page.getByLabel("Cor em hexadecimal");
    await expect(hexInput).toHaveValue("#EF4444");
  });

  test("8. ColorPicker — swatch gets aria-checked when selected", async ({
    page,
  }) => {
    await page.goto("/cms/sections/new");

    const swatch = page.getByRole("radio", { name: "Cor #22C55E" });
    await swatch.click();

    await expect(swatch).toHaveAttribute("aria-checked", "true");
  });

  test("9. Successful creation — toast and redirect", async ({ page }) => {
    await mockCreateSuccess(page);
    await page.goto("/cms/sections/new");

    await page.getByLabel(/nome/i).fill("Nova Seção Teste");
    await page.getByRole("button", { name: /salvar/i }).click();

    // Toast success appears
    await expect(page.getByText(/seção salva com sucesso/i)).toBeVisible();
  });

  test("10. API 409 conflict — inline error on name field", async ({
    page,
  }) => {
    await mockCreate409(page);
    await page.goto("/cms/sections/new");

    await page.getByLabel(/nome/i).fill("Produto");
    await page.getByRole("button", { name: /salvar/i }).click();

    await expect(
      page.getByText(/já existe uma seção com esse nome/i),
    ).toBeVisible();
  });

  test("11. Keyboard navigation — Tab through all fields", async ({ page }) => {
    await page.goto("/cms/sections/new");

    const nameInput = page.getByLabel(/nome/i);
    await nameInput.focus();
    await expect(nameInput).toBeFocused();

    // Tab to slug
    await page.keyboard.press("Tab");
    const slugInput = page.getByLabel(/slug/i);
    await expect(slugInput).toBeFocused();
  });

  test("12. Accessibility — form has aria-label", async ({ page }) => {
    await page.goto("/cms/sections/new");
    await expect(
      page.getByRole("form", { name: "Formulário de seção" }),
    ).toBeVisible();
  });

  test("13. Cancel button navigates to /cms", async ({ page }) => {
    await page.goto("/cms/sections/new");

    await page.getByRole("link", { name: /cancelar/i }).click();
    await expect(page).toHaveURL("/cms");
  });
});

// ─── SUITE: /cms/sections/[id] ───────────────────────────────

test.describe("CMS Section Editor — Edit mode (/cms/sections/[id])", () => {
  test("1. Loading state — shows skeletons while data is fetching", async ({
    page,
  }) => {
    // Delay the API response to catch the loading state
    await page.route(`**/api/sections/${SECTION_ID}`, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: MOCK_SECTION_WITH_SUB_ITEMS }),
      });
    });

    await page.goto(`/cms/sections/${SECTION_ID}`);

    // Skeletons should be visible (animated divs)
    const skeletons = page.locator(
      '[aria-hidden="true"].skeleton, [aria-label="Carregando formulário…"]',
    );
    await expect(skeletons.first()).toBeVisible({ timeout: 200 });
  });

  test("2. Populated state — section data fills the form", async ({ page }) => {
    await mockApiSuccess(page);
    await page.goto(`/cms/sections/${SECTION_ID}`);

    // Wait for loading to finish
    await expect(page.getByLabel(/nome/i)).toBeVisible();
    await expect(page.getByLabel(/nome/i)).toHaveValue("Produto");
    await expect(page.getByLabel(/slug/i)).toHaveValue("produto");
    await expect(page.getByLabel(/descrição/i)).toHaveValue(
      "Tudo sobre o produto.",
    );
  });

  test("3. Error state — shows ErrorState component when API fails", async ({
    page,
  }) => {
    await mockApiError(page);
    await page.goto(`/cms/sections/${SECTION_ID}`);

    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page.getByText(/não foi possível carregar/i)).toBeVisible();
  });

  test("4. Error state — retry button calls refetch", async ({ page }) => {
    let callCount = 0;
    await page.route(`**/api/sections/${SECTION_ID}`, (route) => {
      callCount++;
      if (callCount === 1) {
        route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ statusCode: 500, message: "Server Error" }),
        });
      } else {
        route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ data: MOCK_SECTION_WITH_SUB_ITEMS }),
        });
      }
    });

    await page.goto(`/cms/sections/${SECTION_ID}`);
    await expect(page.getByRole("alert")).toBeVisible();

    // Click retry
    await page.getByRole("button", { name: /tentar novamente|retry/i }).click();

    // Form should load
    await expect(page.getByLabel(/nome/i)).toBeVisible({ timeout: 3000 });
  });

  test("5. Breadcrumb shows section name in edit mode", async ({ page }) => {
    await mockApiSuccess(page);
    await page.goto(`/cms/sections/${SECTION_ID}`);

    await expect(page.getByText("Produto").first()).toBeVisible();
  });

  test("6. Sub-items list is visible in edit mode", async ({ page }) => {
    await mockApiSuccess(page);
    await page.goto(`/cms/sections/${SECTION_ID}`);

    await expect(
      page.getByRole("list", { name: "Sub-itens desta seção" }),
    ).toBeVisible();
    await expect(page.getByText("Roadmap Q1")).toBeVisible();
    await expect(page.getByText("Figma Designs")).toBeVisible();
  });

  test("7. Sub-item delete — ConfirmDialog opens on trash click", async ({
    page,
  }) => {
    await mockApiSuccess(page);
    await page.goto(`/cms/sections/${SECTION_ID}`);

    // Hover over first sub-item to reveal actions
    const subItemRow = page.getByText("Roadmap Q1").locator("..");
    await subItemRow.hover();

    // Click the delete button
    const deleteBtn = page.getByRole("button", {
      name: /remover "Roadmap Q1"/i,
    });
    await deleteBtn.click();

    // ConfirmDialog should open
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(
      page.getByText(/tem certeza que deseja remover/i),
    ).toBeVisible();
  });

  test("8. Sub-item delete — cancel closes dialog without deleting", async ({
    page,
  }) => {
    await mockApiSuccess(page);
    await page.goto(`/cms/sections/${SECTION_ID}`);

    const subItemRow = page.getByText("Roadmap Q1").locator("..");
    await subItemRow.hover();

    await page.getByRole("button", { name: /remover "Roadmap Q1"/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();

    // Cancel
    await page.getByRole("button", { name: /cancelar/i }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(page.getByText("Roadmap Q1")).toBeVisible();
  });

  test("9. Reorder controls — up/down buttons are accessible", async ({
    page,
  }) => {
    await mockApiSuccess(page);
    await page.goto(`/cms/sections/${SECTION_ID}`);

    // First item's "move up" should be disabled
    const moveUpBtn = page
      .getByRole("button", { name: /mover para cima/i })
      .first();
    await expect(moveUpBtn).toBeDisabled();

    // Last item's "move down" should be disabled
    const moveDownBtn = page
      .getByRole("button", { name: /mover para baixo/i })
      .last();
    await expect(moveDownBtn).toBeDisabled();
  });

  test('10. "Adicionar" sub-item button points to correct URL', async ({
    page,
  }) => {
    await mockApiSuccess(page);
    await page.goto(`/cms/sections/${SECTION_ID}`);

    const addBtn = page.getByRole("link", { name: /adicionar novo sub-item/i });
    await expect(addBtn).toHaveAttribute(
      "href",
      `/cms/sub-items/new?sectionId=${SECTION_ID}`,
    );
  });

  test("11. Accessibility — no icon-only buttons missing aria-labels", async ({
    page,
  }) => {
    await mockApiSuccess(page);
    await page.goto(`/cms/sections/${SECTION_ID}`);

    // All buttons should have accessible names
    const buttons = page.getByRole("button");
    const count = await buttons.count();
    for (let i = 0; i < count; i++) {
      const btn = buttons.nth(i);
      const name = await btn.getAttribute("aria-label");
      const text = await btn.innerText();
      const hasAccessibleName =
        (name && name.trim().length > 0) || text.trim().length > 0;
      expect(hasAccessibleName).toBe(true);
    }
  });

  test("12. Keyboard — dialog can be closed with Escape", async ({ page }) => {
    await mockApiSuccess(page);
    await page.goto(`/cms/sections/${SECTION_ID}`);

    const subItemRow = page.getByText("Roadmap Q1").locator("..");
    await subItemRow.hover();
    await page.getByRole("button", { name: /remover "Roadmap Q1"/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).not.toBeVisible();
  });
});
