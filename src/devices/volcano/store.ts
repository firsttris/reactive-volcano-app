import { createStore, onCleanup } from "solid-js";
import type { AnalysisResult } from "../shared/analysis";
import { createDebouncedWriter } from "../shared/debouncedWriter";
import type { StoreCallbacks } from "../shared/storeCallbacks";
import type { VolcanoDriver, VolcanoValues } from "./driver";
import {
  analyzeVolcano,
  clamp,
  hasBit,
  Limits,
  Register1Bit,
  Register2Bit,
  Register3Bit,
} from "./protocol";

// +/- buttons and sliders fire many changes; only the last one is written.
// Values held by the writer are not overwritten by incoming notifications.
const WRITE_DEBOUNCE_MS = 300;
const IGNORE_UPDATES_AFTER_WRITE_MS = 1000;

type DebouncedField = "targetTemp" | "shutoffTime" | "brightness";

export interface VolcanoState extends VolcanoValues {
  loaded: boolean;
}

/**
 * Reactive state for a connected Volcano. Must be called inside a Solid owner
 * (component/provider); starts the driver and unsubscribes on cleanup.
 */
export const createVolcanoStore = (
  driver: VolcanoDriver,
  { onStartFailed, onCommandFailed }: StoreCallbacks = {}
) => {
  const [state, setState] = createStore<VolcanoState>({
    loaded: false,
    targetTemp: 0,
    currentTemp: 0,
    register1: 0,
    register2: 0,
    register3: 0,
    autoOffRemaining: 0,
    shutoffTime: 0,
    brightness: 0,
    heatingHours: 0,
    heatingMinutes: 0,
  });

  /** Reports a change the device did not take over and shows its real state */
  const handleFailure = (error: unknown) => {
    onCommandFailed?.(error);
    driver.refresh().catch(() => {});
  };

  const writer = createDebouncedWriter<DebouncedField>({
    debounceMs: WRITE_DEBOUNCE_MS,
    holdAfterWriteMs: IGNORE_UPDATES_AFTER_WRITE_MS,
    onError: handleFailure,
  });

  const handleUpdate = (update: Partial<VolcanoValues>) => {
    const next = { ...update };
    for (const field of Object.keys(next) as (keyof VolcanoValues)[]) {
      if (writer.isHeld(field as DebouncedField)) delete next[field];
    }
    setState((draft) => {
      Object.assign(draft, next);
    });
  };

  // Subscribe before starting so the initial reads arrive
  const unsubscribe = driver.subscribe(handleUpdate);
  driver
    .start()
    .then(() =>
      setState((draft) => {
        draft.loaded = true;
      })
    )
    .catch((error) => {
      console.error("Volcano start failed:", error);
      onStartFailed?.(error);
    });

  onCleanup(() => {
    unsubscribe();
    writer.dispose();
  });

  // Show a register bit change right away; the notification confirms it
  const setRegister1Bit = (bit: number, set: boolean) =>
    setState((draft) => {
      draft.register1 = set ? draft.register1 | bit : draft.register1 & ~bit;
    });

  const logFailure = (action: string) => (error: unknown) => {
    console.error(`Volcano ${action} failed:`, error);
    handleFailure(error);
  };

  const actions = {
    /** Target temperature in °C, written after the user stops clicking */
    setTargetTemp(celsius: number) {
      const value = clamp(celsius, Limits.MIN_TEMP, Limits.MAX_TEMP);
      setState((draft) => {
        draft.targetTemp = value;
      });
      writer.schedule("targetTemp", () => driver.setTargetTemperature(value));
    },
    /** Target temperature in °C, written immediately (for workflows) */
    async applyTargetTemp(celsius: number) {
      const value = clamp(celsius, Limits.MIN_TEMP, Limits.MAX_TEMP);
      // Workflow steps can hold 0.1 °C; the device reports whole degrees
      setState((draft) => {
        draft.targetTemp = Math.round(value);
      });
      await driver.setTargetTemperature(value);
    },
    async setHeater(on: boolean) {
      const before = hasBit(state.register1, Register1Bit.HEATER);
      setRegister1Bit(Register1Bit.HEATER, on);
      try {
        await (on ? driver.heaterOn() : driver.heaterOff());
      } catch (error) {
        // Show the state the device still has
        setRegister1Bit(Register1Bit.HEATER, before);
        throw error;
      }
    },
    async setPump(on: boolean) {
      const before = hasBit(state.register1, Register1Bit.PUMP);
      setRegister1Bit(Register1Bit.PUMP, on);
      try {
        await (on ? driver.pumpOn() : driver.pumpOff());
      } catch (error) {
        setRegister1Bit(Register1Bit.PUMP, before);
        throw error;
      }
    },
    /** Switches heater and pump on or off by hand and reports a failure */
    toggleHeater: () =>
      actions
        .setHeater(!hasBit(state.register1, Register1Bit.HEATER))
        .catch(logFailure("heater")),
    togglePump: () =>
      actions
        .setPump(!hasBit(state.register1, Register1Bit.PUMP))
        .catch(logFailure("pump")),
    /**
     * Switches heater and pump off, even if they seem to be off: the shown
     * state may be wrong after a failed write. One failing does not keep the
     * other from being switched off; rejects if one may still be running.
     */
    async switchOff() {
      const results = await Promise.allSettled([
        actions.setPump(false),
        actions.setHeater(false),
      ]);
      const failed = results.find((result) => result.status === "rejected");
      if (failed) throw failed.reason;
    },
    setShutoffTime(seconds: number) {
      setState((draft) => {
        draft.shutoffTime = seconds;
      });
      writer.schedule("shutoffTime", () => driver.setShutoffTime(seconds));
    },
    setBrightness(value: number) {
      const brightness = clamp(
        value,
        Limits.MIN_BRIGHTNESS,
        Limits.MAX_BRIGHTNESS
      );
      setState((draft) => {
        draft.brightness = brightness;
      });
      writer.schedule("brightness", () => driver.setBrightness(brightness));
    },
    setVibration(enabled: boolean) {
      setState((draft) => {
        draft.register3 = enabled
          ? draft.register3 & ~Register3Bit.VIBRATION_DISABLED
          : draft.register3 | Register3Bit.VIBRATION_DISABLED;
      });
      return driver.setVibration(enabled).catch(logFailure("vibration"));
    },
    setDisplayOnCooling(enabled: boolean) {
      setState((draft) => {
        draft.register2 = enabled
          ? draft.register2 & ~Register2Bit.DISPLAY_ON_COOLING_DISABLED
          : draft.register2 | Register2Bit.DISPLAY_ON_COOLING_DISABLED;
      });
      return driver.setDisplayOnCooling(enabled).catch(logFailure("display"));
    },
    /** Reads the registers and runs the self-check */
    async runAnalysis(): Promise<AnalysisResult> {
      const history = await driver.readDiagnostics();
      return analyzeVolcano({
        register1: state.register1,
        register2: state.register2,
        register3: state.register3,
        brightness: state.brightness,
        ...history,
        serialNumber: driver.info.serialNumber,
        now: new Date(),
      });
    },
    setIsCelsius(isCelsius: boolean) {
      setState((draft) => {
        draft.register2 = isCelsius
          ? draft.register2 & ~Register2Bit.FAHRENHEIT
          : draft.register2 | Register2Bit.FAHRENHEIT;
      });
      return driver.setFahrenheit(!isCelsius).catch(logFailure("unit"));
    },
  };

  const derived = {
    isHeating: () => hasBit(state.register1, Register1Bit.HEATER),
    isPumpActive: () => hasBit(state.register1, Register1Bit.PUMP),
    isAutoShutdownActive: () =>
      hasBit(state.register1, Register1Bit.AUTO_SHUTDOWN),
    isCelsius: () => !hasBit(state.register2, Register2Bit.FAHRENHEIT),
    isDisplayOnCooling: () =>
      !hasBit(state.register2, Register2Bit.DISPLAY_ON_COOLING_DISABLED),
    isVibrationOn: () =>
      !hasBit(state.register3, Register3Bit.VIBRATION_DISABLED),
  };

  return { state, actions, derived, info: driver.info };
};

export type VolcanoStore = ReturnType<typeof createVolcanoStore>;
