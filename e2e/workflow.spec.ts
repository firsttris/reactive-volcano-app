import type { Page } from "@playwright/test";
import type { MockBluetooth } from "./helpers/bluetooth-mock";
import { expect, test } from "./helpers/fixtures";

const HEATER_OFF = "10110010";
const PUMP_OFF = "10110014";

type WithMock = { bluetooth: MockBluetooth };

const connect = async (page: Page) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: /Connect/ })
    .first()
    .click();
  await page.waitForURL(/volcano/, { timeout: 10_000 });
};

const openWorkflows = (page: Page) =>
  page.getByRole("link", { name: "Workflows" }).click();

const startWorkflow = async (page: Page, index = 1) => {
  await page
    .getByRole("button", { name: "Start", exact: true })
    .nth(index)
    .click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
};

const writes = (page: Page) =>
  page.evaluate(
    () => (window.navigator as unknown as WithMock).bluetooth._writes
  );

const failWrites = (page: Page, uuids: string[]) =>
  page.evaluate((uuids) => {
    (window.navigator as unknown as WithMock).bluetooth._failWrites = uuids;
  }, uuids);

const dropConnection = (page: Page) =>
  page.evaluate(() =>
    (
      window.navigator as unknown as WithMock
    ).bluetooth._currentDevice?.gatt?.disconnect()
  );

test.describe("Workflow - Ablauf", () => {
  test.beforeEach(async ({ page, bluetoothDevice }) => {
    await bluetoothDevice("VOLCANO");
    await connect(page);
    await openWorkflows(page);
  });

  test("sollte pausieren, fortsetzen und beim Stoppen alles ausschalten", async ({
    page,
  }) => {
    await startWorkflow(page);
    await expect(page.getByText(/^Holding/).last()).toBeVisible();

    await page.getByRole("button", { name: "Pause" }).click();
    await expect(page.getByText("Paused").last()).toBeVisible();
    await page.getByRole("button", { name: "Resume" }).click();
    await expect(page.getByText(/^Holding/).last()).toBeVisible();

    await page.getByRole("button", { name: "Stop" }).first().click();
    await expect(page.getByRole("button", { name: "Pause" })).toBeHidden();
    await expect
      .poll(() => writes(page))
      .toEqual(expect.arrayContaining([HEATER_OFF, PUMP_OFF]));
  });

  test("sollte melden, wenn sich die Heizung nicht ausschalten lässt", async ({
    page,
  }) => {
    await startWorkflow(page);
    await expect(page.getByText(/^Holding/).last()).toBeVisible();
    await failWrites(page, [HEATER_OFF]);
    await page.getByRole("button", { name: "Stop" }).first().click();

    await expect(page.getByText(/could not be switched off/)).toBeVisible();
    expect(await writes(page)).toContain(PUMP_OFF);

    await failWrites(page, []);
    await page.getByRole("button", { name: "Try again" }).click();
    await expect.poll(() => writes(page)).toContain(HEATER_OFF);
  });

  test("sollte nach einem Verbindungsabbruch das Fortsetzen anbieten", async ({
    page,
  }) => {
    await startWorkflow(page);
    await expect(page.getByText(/^Holding/).last()).toBeVisible();
    await dropConnection(page);
    await expect(page.getByText(/Reconnecting/)).toBeVisible();

    await expect(
      page.getByText("Paused, connection was lost").last()
    ).toBeVisible({ timeout: 10_000 });
    await page.getByRole("button", { name: "Resume" }).click();
    await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  });
});

test.describe("Volcano Gerät - Trennen im Betrieb", () => {
  test.beforeEach(async ({ page, bluetoothDevice }) => {
    await bluetoothDevice("VOLCANO");
    await connect(page);
    await page.getByRole("button", { name: /^Heater/ }).click();
    await page.getByRole("button", { name: "Disconnect" }).click();
  });

  test("sollte anbieten, vorher auszuschalten", async ({ page }) => {
    await page
      .getByRole("button", { name: "Switch off and disconnect" })
      .click();
    await expect(page.getByRole("button", { name: /Connect/ })).toBeVisible();
    expect(await writes(page)).toEqual(
      expect.arrayContaining([HEATER_OFF, PUMP_OFF])
    );
  });

  test("sollte verbunden bleiben, wenn das Ausschalten fehlschlägt", async ({
    page,
  }) => {
    await failWrites(page, [HEATER_OFF]);
    await page
      .getByRole("button", { name: "Switch off and disconnect" })
      .click();
    await expect(page.getByText(/could not be switched off/)).toBeVisible();
    await expect(page).toHaveURL(/volcano/);
  });
});

test("Einstellungen - sollte einen fehlgeschlagenen Schalter zurückstellen", async ({
  page,
  bluetoothDevice,
}) => {
  await bluetoothDevice("VOLCANO");
  await connect(page);
  await page.getByRole("link", { name: "Settings" }).click();
  const vibration = page.getByRole("switch", { name: /Vibration/ });
  await expect(vibration).toBeChecked();

  await failWrites(page, ["1010000e"]);
  await vibration.press("Space");
  await expect(page.getByText(/did not take over the change/)).toBeVisible();
  await expect(vibration).toBeChecked();

  await failWrites(page, []);
  await vibration.press("Space");
  await expect(vibration).not.toBeChecked();
});
