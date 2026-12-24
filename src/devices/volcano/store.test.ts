import { createRoot, flush } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { VolcanoDriver, VolcanoValues } from "./driver";
import { Register1Bit, Register3Bit } from "./protocol";
import { createVolcanoStore } from "./store";

const createFakeDriver = () => {
  let emit: (update: Partial<VolcanoValues>) => void = () => {};
  const values: Partial<VolcanoValues> = {
    register1: Register1Bit.HEATER | Register1Bit.PUMP,
    register3: 0,
    targetTemp: 180,
  };
  const command = () => vi.fn(async () => {});
  return {
    info: { serialNumber: "1", firmwareVersion: "1", bleFirmwareVersion: "1" },
    subscribe: (listener: typeof emit) => {
      emit = listener;
      return () => {};
    },
    // Like the real driver, never while the store is still being created
    start: async () => {
      await Promise.resolve();
      emit(values);
    },
    refresh: vi.fn(async () => emit(values)),
    setTargetTemperature: command(),
    heaterOn: command(),
    heaterOff: command(),
    pumpOn: command(),
    pumpOff: command(),
    setShutoffTime: command(),
    setBrightness: command(),
    setVibration: command(),
    setDisplayOnCooling: command(),
    setFahrenheit: command(),
    readDiagnostics: vi.fn(),
    dispose: command(),
  } satisfies VolcanoDriver;
};

describe("createVolcanoStore", () => {
  let driver: ReturnType<typeof createFakeDriver>;
  let store: ReturnType<typeof createVolcanoStore>;
  let dispose: () => void;
  const onCommandFailed = vi.fn();
  const broken = async () => {
    throw new Error("GATT error");
  };

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.spyOn(console, "error").mockImplementation(() => {});
    onCommandFailed.mockClear();
    driver = createFakeDriver();
    dispose = createRoot((dispose) => {
      store = createVolcanoStore(driver, { onCommandFailed });
      return dispose;
    });
    await vi.advanceTimersByTimeAsync(0);
    flush();
  });

  afterEach(() => {
    dispose();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("switches heater and pump off", async () => {
    expect(store.derived.isHeating()).toBe(true);
    await store.actions.switchOff();
    flush();
    expect(store.derived.isHeating()).toBe(false);
    expect(store.derived.isPumpActive()).toBe(false);
  });

  it("switches the pump off even if the heater fails, and the reverse", async () => {
    driver.heaterOff.mockImplementation(broken);
    await expect(store.actions.switchOff()).rejects.toThrow("GATT error");
    flush();
    expect(driver.pumpOff).toHaveBeenCalledOnce();
    expect(store.derived.isPumpActive()).toBe(false);
    expect(store.derived.isHeating()).toBe(true);

    driver.heaterOff.mockImplementation(async () => {});
    driver.pumpOff.mockImplementation(broken);
    await expect(store.actions.switchOff()).rejects.toThrow("GATT error");
    expect(driver.heaterOff).toHaveBeenCalledTimes(2);
  });

  it("shows the real state again when a switch fails", async () => {
    driver.setVibration.mockImplementation(broken);
    await store.actions.setVibration(false);
    await vi.advanceTimersByTimeAsync(0);
    flush();
    expect(onCommandFailed).toHaveBeenCalledOnce();
    expect(store.state.register3 & Register3Bit.VIBRATION_DISABLED).toBe(0);
  });

  it("shows the real target again when writing it fails", async () => {
    driver.setTargetTemperature.mockImplementation(broken);
    store.actions.setTargetTemp(200);
    flush();
    expect(store.state.targetTemp).toBe(200);
    await vi.advanceTimersByTimeAsync(300);
    flush();
    expect(onCommandFailed).toHaveBeenCalledOnce();
    expect(store.state.targetTemp).toBe(180);
  });
});
