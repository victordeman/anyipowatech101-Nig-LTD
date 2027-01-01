import { expect, test } from "@playwright/test";

test.describe("Admin flows", () => {
  test("unauthenticated /admin redirects to login", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("admin login, quote status update, and public track reflection", async ({ page, request }) => {
    // Seed a quote via the public API
    const quoteRes = await request.post("/api/quotes", {
      data: {
        customerName: "Admin Flow Customer",
        phone: "08051112233",
        email: "",
        state: "FCT - Abuja",
        city: "Maitama",
        serviceType: "Commercial Parallel Power Room (20kVA–100kVA+)",
        propertyType: "Office / Commercial Plaza",
        message: "E2E admin flow",
        honeypot: "",
      },
    });
    expect(quoteRes.ok()).toBeTruthy();
    const { referenceCode } = await quoteRes.json();
    expect(referenceCode).toMatch(/^APW-/);

    // Login
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill("admin@anyipowatech101.com");
    await page.getByLabel("Password").fill("Anyipowatech101!Admin");
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/admin($|\?)/, { timeout: 15000 });
    await expect(page.getByText("Operations Overview")).toBeVisible();

    // Open quotes manager and find the new quote
    await page.goto("/admin/quotes");
    await expect(page.getByText(referenceCode)).toBeVisible({ timeout: 10000 });
    await page.getByRole("button", { name: "Open" }).first().click();

    // Update status + amount
    await page.getByLabel("Status").selectOption("QUOTED");
    await page.getByLabel(/Quoted Amount/i).fill("12500000");
    await page.getByRole("button", { name: /Save Changes/i }).click();
    await page.waitForTimeout(1500);

    // Verify on public tracker
    await page.goto("/track");
    await page.locator("#referenceCode").fill(referenceCode);
    await page.locator("#verification").fill("2233");
    await page.getByRole("button", { name: /Track My Quote/i }).click();
    await expect(page.getByText("Admin Flow Customer")).toBeVisible({ timeout: 10000 });
    await expect(page.getByText("₦").first()).toBeVisible();
  });

  test("admin can view projects and packages managers", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill("admin@anyipowatech101.com");
    await page.getByLabel("Password").fill("Anyipowatech101!Admin");
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/admin($|\?)/, { timeout: 15000 });

    await page.goto("/admin/projects");
    await expect(page.getByText(/projects \(/)).toBeVisible();

    await page.goto("/admin/packages");
    await expect(page.getByText(/Edit pricing, stock/i)).toBeVisible();
  });
});
