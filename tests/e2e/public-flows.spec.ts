import { expect, test } from "@playwright/test";

test.describe("Public flows", () => {
  test("homepage renders hero, services, projects, and packages", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Reliable Solar, Parallel LiFePO4 Storage/i })
    ).toBeVisible();
    await expect(page.getByText("Full-Spectrum Power & Electrical Engineering")).toBeVisible();
    await expect(page.getByText("Featured Installations & Field Projects")).toBeVisible();
    await expect(page.getByText("Popular Solar & Inverter Packages")).toBeVisible();
    // No broken images
    const brokenImages = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll("img"));
      return imgs.filter((img) => img.complete && img.naturalWidth === 0).length;
    });
    expect(brokenImages).toBe(0);
  });

  test("projects gallery filters by category and opens lightbox", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.getByText("Solar, Storage & Electrical Engineering Portfolio")).toBeVisible();

    const allCountText = await page.getByText(/Showing/).textContent();
    expect(allCountText).toContain("projects");

    // Filter to lighting
    await page.getByRole("tab", { name: "POP & LED Lighting" }).click();
    await expect(page).toHaveURL(/category=LIGHTING_POP/);

    // Open first project card
    await page.getByRole("link").filter({ hasText: /Architectural POP/i }).first().click();
    await expect(page).toHaveURL(/\/projects\/architectural-pop/);

    // Open lightbox
    const galleryButton = page.locator("button.group").first();
    await galleryButton.click();
    await expect(page.getByRole("dialog", { name: "Project photo lightbox" })).toBeVisible();

    // Close with Escape
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Project photo lightbox" })).not.toBeVisible();
  });

  test("load calculator sizes a system and hands off to quote form", async ({ page }) => {
    await page.goto("/calculator");
    await expect(page.getByText("Load & Solar System Calculator")).toBeVisible();

    // Default rows already produce a recommendation
    await expect(page.getByText("Recommended System")).toBeVisible();
    const inverterValue = page.locator("text=/ kVA/").first();
    await expect(inverterValue).toBeVisible();

    // Follow sizing into the quote form
    await page.getByRole("link", { name: /Send This Sizing for a Formal Quote/i }).click();
    await expect(page).toHaveURL(/\/quote\?/);
    await expect(page.getByText(/From your calculator:/i)).toBeVisible();
  });

  test("quote submission returns a reference code that is trackable", async ({ page }) => {
    await page.goto("/quote");
    await page.getByLabel(/Full Name/i).fill("E2E Test Customer");
    await page.getByLabel(/Phone \/ WhatsApp Number/i).fill("08039998888");
    await page.getByLabel(/State/i).selectOption("Lagos");
    await page.getByLabel(/City \/ Area/i).fill("Lekki");
    await page.getByLabel(/Property Type/i).selectOption("Duplex / Detached Home");
    await page.getByLabel(/Service Required/i).selectOption("Residential Solar & Inverter System");
    await page.getByRole("button", { name: /Submit Quote/i }).click();

    await expect(page.getByText("Request Received")).toBeVisible({ timeout: 15000 });
    const refCode = await page.locator(".font-mono.tracking-wider").textContent();
    expect(refCode).toMatch(/^APW-\d{4}-[A-Z2-9]{4}$/);

    // Track it with phone digits
    await page.getByRole("link", { name: /Track Your Quote Status/i }).click();
    await page.locator("#referenceCode").fill(refCode!.trim());
    await page.locator("#verification").fill("8888");
    await page.getByRole("button", { name: /Track My Quote/i }).click();
    await expect(page.getByText("E2E Test Customer")).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("Request Received", { exact: false }).first()).toBeVisible();
  });

  test("track lookup rejects wrong verification", async ({ page }) => {
    await page.goto("/track");
    await page.locator("#referenceCode").fill("APW-2027-ZZZZ");
    await page.locator("#verification").fill("0000");
    await page.getByRole("button", { name: /Track My Quote/i }).click();
    await expect(page.getByText(/No matching quote found/i)).toBeVisible({ timeout: 10000 });
  });
});
