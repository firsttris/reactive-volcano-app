import type { Page } from "@playwright/test";
import type { MockBluetooth } from "./helpers/bluetooth-mock";
import { expect, test } from "./helpers/fixtures";

const HEATER_OFF = "10110010";
const PUMP_ON = "10110013";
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
  await expect(
    page.getByRole("button", { name: "Pause", exact: true })
  ).toBeVisible();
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

    await page.getByRole("button", { name: "Pause", exact: true }).click();
    await expect(page.getByText("Paused").last()).toBeVisible();
    await page.getByRole("button", { name: "Resume" }).click();
    await expect(page.getByText(/^Holding/).last()).toBeVisible();

    await page.getByRole("button", { name: "Stop" }).first().click();
    await expect(
      page.getByRole("button", { name: "Pause", exact: true })
    ).toBeHidden();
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
    await expect(
      page.getByRole("button", { name: "Pause", exact: true })
    ).toBeVisible();
  });
});

test("Workflow - sollte einen geteilten Workflow bis zum Ende ausführen", async ({
  page,
  bluetoothDevice,
}) => {
  await bluetoothDevice("VOLCANO");
  const code = Buffer.from(
    JSON.stringify({
      n: "Short",
      s: [
        [180, 0, 1],
        [190, 1, 1],
      ],
    })
  ).toString("base64url");
  await page.goto(`/?workflow=${code}`);
  await page
    .getByRole("button", { name: /Connect/ })
    .first()
    .click();
  await page.getByRole("button", { name: "Import", exact: true }).click();
  await page.getByRole("button", { name: "Start", exact: true }).last().click();

  await expect(page.getByText("Step 2/2").first()).toBeVisible({
    timeout: 10_000,
  });
  await expect(
    page.getByRole("button", { name: "Pause", exact: true })
  ).toBeHidden({
    timeout: 10_000,
  });
  const log = await writes(page);
  expect(log.filter((uuid) => uuid === "10110013")).toHaveLength(2);
  expect(log.slice(-2).sort()).toEqual([HEATER_OFF, PUMP_OFF]);
});

test("Verlauf - sollte eine Session aufzeichnen", async ({
  page,
  bluetoothDevice,
}) => {
  await page.clock.install();
  await bluetoothDevice("VOLCANO");
  await connect(page);
  const heater = page.getByRole("button", { name: /^Heater/ });
  await heater.click();
  await expect(heater).toHaveAttribute("aria-pressed", "true");
  await page.clock.fastForward(60_000);
  await heater.click();
  await expect(heater).toHaveAttribute("aria-pressed", "false");

  await page.getByRole("link", { name: "History" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await expect(page.getByRole("listitem")).toContainText("Volcano Hybrid");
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

test("Meldungen - sollte stehen lassen, dass sich die Heizung nicht ausschalten lässt", async ({
  page,
  bluetoothDevice,
}) => {
  await bluetoothDevice("VOLCANO");
  await connect(page);
  await openWorkflows(page);
  await failWrites(page, [PUMP_ON, HEATER_OFF]);
  // Pumping fails, which ends the run; then the heater does not go off
  await page
    .getByRole("button", { name: "Start", exact: true })
    .first()
    .click();
  const message = page.getByText(/could not be switched off/);
  await expect(message).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(6_000);
  await expect(message).toBeVisible();
});

test("Workflow - sollte einen gelöschten Workflow nach dem Verbinden nicht mehr anbieten", async ({
  page,
  bluetoothDevice,
}) => {
  await bluetoothDevice("VOLCANO");
  await connect(page);
  await openWorkflows(page);
  await page.getByRole("button", { name: "Start", exact: true }).nth(1).click();
  await expect(page.getByText(/^Holding/).last()).toBeVisible();
  // The device does not come back, so the app gives up
  await page.evaluate(() => {
    const { bluetooth } = window.navigator as unknown as WithMock;
    bluetooth._failConnect = true;
    bluetooth._currentDevice?.gatt?.disconnect();
  });
  await page.getByRole("button", { name: "Cancel" }).click();

  await page.getByRole("link", { name: "Workflows" }).click();
  await page.getByRole("button", { name: "More actions" }).nth(1).click();
  await page.getByRole("menuitem", { name: "Delete" }).click();
  await expect(page.getByText("With pauses", { exact: true })).toHaveCount(0);
  await page.evaluate(() => {
    (window.navigator as unknown as WithMock).bluetooth._failConnect = false;
  });
  // Without a reload, which would forget the run anyway
  await page.getByRole("link", { name: "Connect" }).click();
  await page
    .getByRole("button", { name: /Connect/ })
    .first()
    .click();
  await expect(page.getByRole("button", { name: /^Heater/ })).toBeVisible();
  await page.waitForTimeout(1_000);
  await expect(page.getByText(/connection was lost/)).toHaveCount(0);
});
