import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { expect, test } from "./helpers/fixtures";

const startDemo = async (page: Page, device: string) => {
  await page.goto("/");
  await page
    .getByRole("group", { name: "Demo" })
    .getByRole("button", { name: device })
    .click();
  await expect(page.getByText("Demo, no real device")).toBeVisible();
};

test.describe("Demo ohne Gerät", () => {
  test("sollte einen Volcano aufheizen und eine Voreinstellung ändern", async ({
    page,
  }) => {
    await startDemo(page, "Volcano");
    await page.getByRole("button", { name: /^Heater/ }).click();
    await expect(page.getByText("Heating up")).toBeVisible();
    await expect(page.getByRole("progressbar")).toContainText(/3\d|4\d/);

    await page.getByRole("button", { name: "Increase temperature" }).click();
    await page.getByRole("button", { name: "Change presets" }).click();
    await page.getByRole("button", { name: "170°" }).click();
    await expect(page.getByRole("button", { name: "186°" })).toBeVisible();
    await page.reload();
    await startDemo(page, "Volcano");
    await expect(page.getByRole("button", { name: "186°" })).toBeVisible();
    await expect(page.getByRole("button", { name: "170°" })).toHaveCount(0);
  });

  test("sollte in °F um genau ein Grad verstellen", async ({ page }) => {
    await startDemo(page, "Venty");
    await page.getByRole("link", { name: "Settings" }).click();
    await page.getByRole("button", { name: "Fahrenheit (°F)" }).click();
    await page.getByRole("link", { name: "Control" }).click();
    const gauge = page.getByRole("progressbar");
    await expect(gauge).toContainText("365");
    const increase = page.getByRole("button", { name: "Increase temperature" });
    for (const fahrenheit of ["366", "367", "368"]) {
      await increase.click();
      await expect(gauge).toContainText(fahrenheit);
    }
  });

  test("sollte die Crafty zeigen und wieder verlassen", async ({ page }) => {
    await startDemo(page, "Crafty");
    await expect(page.getByRole("button", { name: /^Heater/ })).toBeVisible();
    await page.getByRole("button", { name: "Disconnect" }).click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Disconnect" })
      .click();
    await expect(page).toHaveURL(/connect$/);
  });
});

test.describe("Ohne Verbindung", () => {
  test("sollte Workflows bearbeiten, aber nicht starten", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Workflows" }).click();
    await expect(page.getByText("With pauses")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Start", exact: true })
    ).toHaveCount(0);

    await page.getByRole("button", { name: "New" }).click();
    await page.getByRole("button", { name: "Add step" }).click();
    const step = page.getByRole("listitem");
    await expect(step).toHaveCount(1);
    const temperature = step.getByRole("button", {
      name: "Increase temperature",
    });
    await temperature.click();
    await temperature.click();
    await expect(step.getByText("187 °C").first()).toBeVisible();

    // Everything is stored
    await page.reload();
    await expect(step.getByText("187 °C").first()).toBeVisible();
  });

  test("sollte eine Sicherung speichern und einspielen", async ({ page }) => {
    await page.goto("/offline/workflows");
    await page.getByRole("button", { name: "More actions" }).last().click();
    await page.getByRole("menuitem", { name: "Delete" }).click();
    await expect(page.getByText("Strong", { exact: true })).toHaveCount(0);

    await page.getByRole("link", { name: "Settings" }).click();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Save", exact: true }).click(),
    ]);
    const backup = await readFile(await download.path(), "utf8");
    expect(JSON.parse(backup).workflows).toHaveLength(3);

    const restore = async (buffer: Buffer) => {
      const [chooser] = await Promise.all([
        page.waitForEvent("filechooser"),
        page.getByRole("button", { name: "Restore", exact: true }).click(),
      ]);
      await chooser.setFiles({
        name: "backup.json",
        mimeType: "application/json",
        buffer,
      });
    };
    await restore(Buffer.from("{}"));
    await expect(page.getByText("not a valid backup")).toBeVisible();

    const changed = JSON.parse(backup);
    changed.workflows[0].name = "From the backup";
    await restore(Buffer.from(JSON.stringify(changed)));
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Restore" })
      .click();
    await page.getByRole("link", { name: "Workflows" }).click();
    await expect(page.getByText("From the backup")).toBeVisible();
  });

  test("sollte die Sprache ohne Neuladen umschalten", async ({ page }) => {
    await page.goto("/offline/settings");
    await page.evaluate(() => {
      document.body.dataset.sameDocument = "yes";
    });
    await page.getByRole("button", { name: "Deutsch" }).click();
    await expect(
      page.getByRole("heading", { name: "Einstellungen" })
    ).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.locator("body")).toHaveAttribute(
      "data-same-document",
      "yes"
    );
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Einstellungen" })
    ).toBeVisible();
  });
});

test("Meldungen - sollte eine einfache Meldung wieder ausblenden", async ({
  page,
}) => {
  await page.goto("/offline/settings");
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    page.getByRole("button", { name: "Restore", exact: true }).click(),
  ]);
  await chooser.setFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  const message = page.getByText("not a valid backup");
  await expect(message).toBeVisible();
  await expect(message).toBeHidden({ timeout: 7_000 });
});

test("Workflow - sollte beim Zurückholen eines Schritts andere Änderungen behalten", async ({
  page,
}) => {
  await page.goto("/offline/workflows");
  await page.getByText("With pauses", { exact: true }).click();
  const steps = page.getByRole("listitem");
  await expect(steps).toHaveCount(4);
  await steps.first().getByRole("button", { name: "Delete step" }).click();
  await expect(steps).toHaveCount(3);
  await steps.first().getByRole("button", { name: /192/ }).click();
  await steps
    .first()
    .getByRole("button", { name: "Increase temperature" })
    .click();
  await expect(steps.first().getByText("193 °C").first()).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(steps).toHaveCount(4);
  await expect(steps.nth(0).getByText("182 °C").first()).toBeVisible();
  await expect(steps.nth(1).getByText("193 °C").first()).toBeVisible();
});

test("Demo - sollte die Einheit des letzten Geräts nicht überschreiben", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("lastTemperatureUnit", "F"));
  await page
    .getByRole("group", { name: "Demo" })
    .getByRole("button", { name: "Crafty" })
    .click();
  await expect(page.getByText("Demo, no real device")).toBeVisible();
  await expect(page.getByRole("progressbar")).toContainText("24");
  await page.waitForTimeout(500);
  await page.goto("/offline/workflows");
  await page.getByText("With pauses", { exact: true }).click();
  await expect(page.getByText("360 °F")).toBeVisible();
});
