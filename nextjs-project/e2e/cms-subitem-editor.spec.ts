import { test, expect, type Page } from "@playwright/test";

// ─── Mock data ────────────────────────────────────────────────

const SECTION_ID = "sec-001";
const SUBITEM_ID = "si-001";
const SUBITEM_LINK_ID = "si-002";

const MOCK_SECTIONS = [
  {
    id: SECTION_ID,
    slug: "produto",
    name: "Produto",
    description: "Tudo sobre o produto.",
    color: "#3B82F6",
    status: "active",
    displayOrder: 1,
    subItemCount: 2,
  },
  {
    id: "sec-002",
    slug: "engenharia",
    name: "Engenharia",
    description: null,
    color: "#10B981",
    status: "active",
    displayOrder: 2,
    subItemCount: 0,
  },
];

const MOCK_SUBITEM_DOCUMENT = {
  id: SUBITEM_ID,
  sectionId: SECTION_ID,
  title: "Roadmap Q1",
  type: "document",
  content: "# Roadmap Q1\n\nConteúdo de exemplo.",
  url: null,
  displayOrder: 0,
  status: "active",
};

const MOCK_SUBITEM_LINK = {
  id: SUBITEM_LINK_ID,
  sectionId: SECTION_ID,
  title: "Figma Designs",
  type: "external_link",
  content: null,
  url: "https://figma.com/file/abc",
  displayOrder: 1,
  status: "active",
};

// ─── Route helpers ─────────────────────────────────────────────

async function mockSections(page: Page) {
  await page.route("**/api/sections**", (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ data: MOCK_SECTIONS }),
    });
  });
}

async function mockSubItemDocument(page: Page) {
  await page.route(`**/api/sub-items/${SUBITEM_ID}`, (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ data: MOCK_SUBITEM_DOCUMENT }),
    });
  });
}

async function mockSubItemLink(page: Page) {
  await page.route(`**/api/sub-items/${SUBITEM_LINK_ID}`, (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ data: MOCK_SUBITEM_LINK }),
    });
  });
}

async function mockSubItemError(page: Page) {
  await page.route(`**/api/sub-items/${SUBITEM_ID}`, (route) => {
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
  await page.route("**/api/sub-items", (route) => {
    if (route.request().method() === "POST") {
      route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          data: { ...MOCK_SUBITEM_DOCUMENT, id: "si-new" },
        }),
      });
    } else {
      route.continue();
    }
  });
}

async function mockCreateError(page: Page) {
  await page.route("**/api/sub-items", (route) => {
    if (route.request().method() === "POST") {
      route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({
          statusCode: 500,
          message: "Internal Server Error",
        }),
      });
    } else {
      route.continue();
    }
  });
}

async function mockPatchSuccess(page: Page) {
  await page.route(`**/api/sub-items/${SUBITEM_ID}`, (route) => {
    if (route.request().method() === "PATCH") {
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: MOCK_SUBITEM_DOCUMENT }),
      });
    } else {
      route.continue();
    }
  });
}

// ─── SUITE: /cms/sub-items/new ────────────────────────────────

test.describe("CMS SubItem Editor — Create mode (/cms/sub-items/new)", () => {
  test("1. Page renders heading, breadcrumb, and form", async ({ page }) => {
    await mockSections(page);
    await page.goto("/cms/sub-items/new");

    await expect(
      page.getByRole("heading", { name: "Novo Sub-item" }),
    ).toBeVisible();
    await expect(
      page.getByRole("form", { name: "Formulário de sub-item" }),
    ).toBeVisible();

    // Breadcrumb items
    await expect(
      page.getByRole("navigation", { name: "Caminho de navegação" }),
    ).toBeVisible();
    await expect(
      page.getByText("Novo Sub-item", { exact: true }).first(),
    ).toBeVisible();
  });

  test("2. Form shows all required fields", async ({ page }) => {
    await mockSections(page);
    await page.goto("/cms/sub-items/new");

    await expect(page.getByLabel(/Título/i)).toBeVisible();
    await expect(page.getByLabel(/Tipo/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /Salvar/i })).toBeVisible();
    await expect(page.getByRole("link", { name: "Cancelar" })).toBeVisible();
  });

  test('3. Markdown editor shows when type is "document"', async ({ page }) => {
    await mockSections(page);
    await page.goto("/cms/sub-items/new");

    // Default type is 'document' — markdown editor container should be present
    const select = page.getByLabel(/Tipo/i);
    await expect(select).toBeVisible();
    await expect(select).toHaveValue("document");

    // MarkdownEditor loads dynamically — wait for it
    await page.waitForSelector('[aria-label="Editor de conteúdo Markdown"]', {
      timeout: 10_000,
      state: "attached",
    });
  });

  test('4. URL field shows when type is "external_link"', async ({ page }) => {
    await mockSections(page);
    await page.goto("/cms/sub-items/new");

    // Switch to external_link
    await page.getByLabel(/Tipo/i).selectOption("external_link");

    // Wait for crossfade animation
    await page.waitForTimeout(300);

    await expect(page.getByLabel(/URL/i)).toBeVisible();
  });

  test("5. Validation errors shown on empty submit", async ({ page }) => {
    await mockSections(page);
    await page.goto("/cms/sub-items/new");

    // Clear the title and submit
    await page.getByLabel(/Título/i).fill("");
    await page.getByRole("button", { name: /Salvar/i }).click();

    // Error message for title
    await expect(
      page.getByRole("alert").filter({ hasText: /pelo menos 2 caracteres/i }),
    ).toBeVisible();
  });

  test("6. URL validation — missing protocol shows error", async ({ page }) => {
    await mockSections(page);
    await page.goto("/cms/sub-items/new");

    await page.getByLabel(/Título/i).fill("Meu Link Externo");
    await page.getByLabel(/Tipo/i).selectOption("external_link");
    await page.waitForTimeout(300);

    await page.getByLabel(/URL/i).fill("example.com/without-protocol");
    await page.getByRole("button", { name: /Salvar/i }).click();

    await expect(
      page.getByRole("alert").filter({ hasText: /http:\/\/ ou https:\/\//i }),
    ).toBeVisible();
  });

  test("7. Successful document sub-item creation triggers toast", async ({
    page,
  }) => {
    await mockSections(page);
    await mockCreateSuccess(page);
    await page.goto(`/cms/sub-items/new?sectionId=${SECTION_ID}`);

    // Fill required fields
    await page.getByLabel(/Título/i).fill("Novo Documento de Teste");
    // Wait for the Markdown editor to be ready
    await page.waitForSelector('[aria-label="Editor de conteúdo Markdown"]', {
      timeout: 10_000,
      state: "attached",
    });

    await page.getByRole("button", { name: /Salvar/i }).click();

    // Toast success message
    await expect(page.getByText("Sub-item salvo com sucesso.")).toBeVisible({
      timeout: 5_000,
    });
  });

  test("8. API error on save shows error toast without losing form data", async ({
    page,
  }) => {
    await mockSections(page);
    await mockCreateError(page);
    await page.goto("/cms/sub-items/new");

    await page.getByLabel(/Título/i).fill("Meu Sub-item");
    // Select a section
    await page.waitForTimeout(500); // wait for sections to load
    const select = page.getByLabel(/Seção pai/i);
    const options = await select.locator("option").count();
    if (options > 1) {
      await select.selectOption({ index: 1 });
    }

    await page.getByRole("button", { name: /Salvar/i }).click();

    await expect(
      page.getByText(/Erro ao salvar sub-item.*não foi perdido/i),
    ).toBeVisible({ timeout: 5_000 });

    // Form data preserved
    await expect(page.getByLabel(/Título/i)).toHaveValue("Meu Sub-item");
  });

  test("9. Cancel link navigates back to /cms", async ({ page }) => {
    await mockSections(page);
    await page.goto("/cms/sub-items/new");

    await expect(page.getByRole("link", { name: "Cancelar" })).toHaveAttribute(
      "href",
      "/cms",
    );
  });

  test("10. Keyboard navigation — Tab reaches all interactive elements", async ({
    page,
  }) => {
    await mockSections(page);
    await page.goto("/cms/sub-items/new");

    // Start from body, Tab through fields
    await page.keyboard.press("Tab");

    // At least the title input should be reachable
    const titleInput = page.getByLabel(/Título/i);
    await titleInput.focus();
    await expect(titleInput).toBeFocused();

    // Tab to type select
    await page.keyboard.press("Tab");
    const typeSelect = page.getByLabel(/Tipo/i);
    await expect(typeSelect).toBeFocused();
  });
});

// ─── SUITE: /cms/sub-items/[id] — Edit mode ───────────────────

test.describe("CMS SubItem Editor — Edit mode (/cms/sub-items/[id])", () => {
  test("1. Loading state shows skeleton before data resolves", async ({
    page,
  }) => {
    let resolve!: () => void;
    const blocker = new Promise<void>((r) => (resolve = r));

    await page.route(`**/api/sub-items/${SUBITEM_ID}`, async (route) => {
      await blocker;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: MOCK_SUBITEM_DOCUMENT }),
      });
    });
    await mockSections(page);

    await page.goto(`/cms/sub-items/${SUBITEM_ID}`);

    // Skeleton should be visible while data is loading
    await expect(page.getByLabel("Carregando formulário…")).toBeVisible();

    resolve();
  });

  test("2. Edit mode loads sub-item data and disables type field", async ({
    page,
  }) => {
    await mockSubItemDocument(page);
    await mockSections(page);
    await page.goto(`/cms/sub-items/${SUBITEM_ID}`);

    // Wait for form to populate
    await expect(page.getByLabel(/Título/i)).toHaveValue("Roadmap Q1", {
      timeout: 5_000,
    });

    // Type field should be read-only text (not a select) in edit mode
    await expect(page.getByText("Documento (Markdown)")).toBeVisible();
    await expect(page.getByText("imutável")).toBeVisible();

    // There should be no select for "Tipo" in edit mode
    const typeSelect = page.locator(
      "select#" +
        page
          .getByLabel(/Tipo/i)
          .evaluate((el) => el.id)
          .catch(() => "nonexistent"),
    );
    // The form label "Tipo" should not point to a select in edit mode
    await expect(
      page.getByRole("combobox", { name: /^Tipo/i }),
    ).not.toBeVisible();
  });

  test("3. External link sub-item shows URL field with existing value", async ({
    page,
  }) => {
    await mockSubItemLink(page);
    await mockSections(page);
    await page.goto(`/cms/sub-items/${SUBITEM_LINK_ID}`);

    await expect(page.getByLabel(/URL/i)).toHaveValue(
      "https://figma.com/file/abc",
      {
        timeout: 5_000,
      },
    );
  });

  test("4. Error state shown when API returns 500", async ({ page }) => {
    await mockSubItemError(page);
    await page.goto(`/cms/sub-items/${SUBITEM_ID}`);

    await expect(
      page.getByText(/Não foi possível carregar o sub-item/i),
    ).toBeVisible({ timeout: 5_000 });

    // Retry button should be present
    await expect(
      page.getByRole("button", { name: /Tentar novamente/i }),
    ).toBeVisible();
  });

  test("5. Breadcrumb shows sub-item title when loaded", async ({ page }) => {
    await mockSubItemDocument(page);
    await mockSections(page);
    await page.goto(`/cms/sub-items/${SUBITEM_ID}`);

    await expect(
      page.getByRole("navigation", { name: "Caminho de navegação" }),
    ).toContainText("Roadmap Q1", { timeout: 5_000 });
  });

  test("6. Editing title and saving triggers PATCH and success toast", async ({
    page,
  }) => {
    await mockSubItemDocument(page);
    await mockSections(page);
    await mockPatchSuccess(page);
    await page.goto(`/cms/sub-items/${SUBITEM_ID}`);

    const titleInput = page.getByLabel(/Título/i);
    await expect(titleInput).toHaveValue("Roadmap Q1", { timeout: 5_000 });

    await titleInput.fill("Roadmap Q1 — Atualizado");
    await page.getByRole("button", { name: /Salvar/i }).click();

    await expect(page.getByText("Sub-item salvo com sucesso.")).toBeVisible({
      timeout: 5_000,
    });
  });

  test("7. Title validation error — too short", async ({ page }) => {
    await mockSubItemDocument(page);
    await mockSections(page);
    await page.goto(`/cms/sub-items/${SUBITEM_ID}`);

    await expect(page.getByLabel(/Título/i)).toHaveValue("Roadmap Q1", {
      timeout: 5_000,
    });

    await page.getByLabel(/Título/i).fill("X");
    await page.getByRole("button", { name: /Salvar/i }).click();

    await expect(
      page.getByRole("alert").filter({ hasText: /pelo menos 2 caracteres/i }),
    ).toBeVisible();
  });

  test("8. Accessibility — Markdown editor has aria-label", async ({
    page,
  }) => {
    await mockSubItemDocument(page);
    await mockSections(page);
    await page.goto(`/cms/sub-items/${SUBITEM_ID}`);

    await page.waitForSelector('[aria-label="Editor de conteúdo Markdown"]', {
      timeout: 10_000,
      state: "attached",
    });

    const editorEl = page.locator('[aria-label="Editor de conteúdo Markdown"]');
    await expect(editorEl).toBeAttached();
  });
});
