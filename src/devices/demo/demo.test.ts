import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Response, StatusResponse } from "../ventyVeazy/protocol";
import {
  Command,
  encodeBoostTemperature,
  encodeHeaterMode,
  encodeIsCelsius,
  encodeTargetTemperature,
  encodeVibration,
  HeaterMode,
} from "../ventyVeazy/protocol";
import { nextTemperature } from "./simulation";
import { createDemoVenty } from "./ventyVeazy";
import { createDemoVolcano } from "./volcano";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

it("heats to the target and cools down to room temperature", () => {
  expect(nextTemperature(100, 180, true)).toBe(104);
  expect(nextTemperature(179, 180, true)).toBe(180);
  expect(nextTemperature(180, 180, true)).toBe(180);
  expect(nextTemperature(200, 180, true)).toBe(199);
  expect(nextTemperature(24.5, 180, false)).toBe(24);
});

it("reaches the target of a demo Volcano and stops with it", async () => {
  const driver = createDemoVolcano();
  let current = 0;
  driver.subscribe((update) => {
    current = update.currentTemp ?? current;
  });
  await driver.start();
  await driver.setTargetTemperature(60);
  await driver.heaterOn();
  await vi.advanceTimersByTimeAsync(15_000);
  expect(current).toBe(60);
  await driver.dispose();
  expect(vi.getTimerCount()).toBe(0);
});

describe("demo Venty", () => {
  it("takes over what the app writes", async () => {
    const driver = createDemoVenty();
    const responses: Response[] = [];
    driver.subscribe((response) => responses.push(response));
    await driver.send(encodeTargetTemperature(200));
    await driver.send(encodeBoostTemperature(12));
    await driver.send(encodeIsCelsius(false));
    await driver.send(encodeHeaterMode(HeaterMode.BOOST));
    const last = responses[responses.length - 1];
    expect(last.command).toBe(Command.STATUS);
    expect(last.data as StatusResponse).toMatchObject({
      targetTemp: 200,
      boostTemp: 12,
      isCelsius: false,
      heaterMode: HeaterMode.BOOST,
    });
    await driver.send(encodeVibration(false));
    expect(responses[responses.length - 1].data).toMatchObject({
      vibration: false,
      brightness: 7,
    });
  });
});
