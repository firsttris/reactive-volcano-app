import { expect, test } from "../helpers/fixtures";

test.describe("Produktions-Build unter dem Pages-Pfad", () => {
  test("sollte einen Deep-Link nach dem Neuladen öffnen", async ({ page }) => {
    await page.goto("connect");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.reload();
    await expect(page).toHaveURL(/\/reactive-volcano-app\/connect$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("sollte das Manifest unter dem Pfad ausliefern", async ({ page }) => {
    const response = await page.request.get("manifest.webmanifest");
    expect(response.ok()).toBe(true);
    const manifest = await response.json();
    expect(manifest.start_url).toContain("/reactive-volcano-app/");
    expect(manifest.scope).toBe("/reactive-volcano-app/");
  });

  test("sollte offline starten, sobald der Service Worker aktiv ist", async ({
    page,
    context,
  }) => {
    await page.goto("./");
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    // The first load is not controlled yet; the second one is
    await page.reload();
    await expect
      .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
      .toBe(true);

    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("sollte Links und Navigation unter dem Pfad halten", async ({
    page,
    bluetoothDevice,
  }) => {
    await bluetoothDevice("VOLCANO");
    await page.goto("./");
    await page.locator('button:has-text("Connect")').first().click();
    await expect(page).toHaveURL(/\/reactive-volcano-app\/device\/volcano$/);

    await page.getByRole("link", { name: "Workflows" }).click();
    await expect(page).toHaveURL(
      /\/reactive-volcano-app\/device\/volcano\/workflows$/
    );
    await expect(page.getByRole("link", { name: "Workflows" })).toHaveAttribute(
      "aria-current",
      "page"
    );

    await page.getByRole("button", { name: "More actions" }).first().click();
    await page.getByRole("menuitem", { name: "Edit Workflow Steps" }).click();
    await expect(page).toHaveURL(
      /\/reactive-volcano-app\/device\/volcano\/workflow\/list\//
    );
    // The editor still highlights the Workflows tab
    await expect(page.getByRole("link", { name: "Workflows" })).toHaveClass(
      /text-primary/
    );
  });
});
