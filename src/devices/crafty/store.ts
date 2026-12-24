import { createStore, onCleanup } from "solid-js";
import type { AnalysisResult } from "../shared/analysis";
import { createDebouncedWriter } from "../shared/debouncedWriter";
import type { StoreCallbacks } from "../shared/storeCallbacks";
import type { CraftyDriver, CraftyUpdate, CraftyValues } from "./driver";
import {
  analyzeCrafty,
  clamp,
  hasBit,
  isHeaterActive,
  isSetpointReached,
  Limits,
  ProjectRegisterBit,
  StatusRegister2Bit,
  withBit,
} from "./protocol";

// Sliders and +/- buttons fire many changes; only the last one is written.
// Values held by the writer are not overwritten by incoming updates.
const WRITE_DEBOUNCE_MS = 300;
const IGNORE_UPDATES_AFTER_WRITE_MS = 1000;

type DebouncedField =
  | "targetTemp"
  | "boostTemp"
  | "ledBrightness"
  | "autoOffCountdown";

export interface CraftyState extends CraftyValues {
  loaded: boolean;
}

/**
 * Reactive state for a connected Crafty. Must be called inside a Solid owner
 * (component/provider); starts the driver and unsubscribes on cleanup.
 */
export const createCraftyStore = (
  driver: CraftyDriver,
  { onStartFailed, onCommandFailed }: StoreCallbacks = {}
) => {
  const [state, setState] = createStore<CraftyState>({
    loaded: false,
    targetTemp: 0,
    currentTemp: 0,
    boostTemp: 0,
    batteryLevel: 0,
    ledBrightness: 0,
    useHours: 0,
    projectRegister: 0,
    statusRegister2: 0,
    bleFirmwareVersion: null,
    useMinutes: null,
    autoOffCountdown: null,
    autoOffRemaining: null,
    systemStatus: null,
    akkuStatus: null,
    akkuStatus2: null,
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

  const handleUpdate = (update: CraftyUpdate) => {
    const next: CraftyUpdate = { ...update };
    for (const field of Object.keys(next) as (keyof CraftyUpdate)[]) {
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
      console.error("Crafty start failed:", error);
      onStartFailed?.(error);
    });

  onCleanup(() => {
    unsubscribe();
    writer.dispose();
  });

  const logFailure = (action: string) => (error: unknown) => {
    console.error(`Crafty ${action} failed:`, error);
    handleFailure(error);
  };

  // Show the change right away; the read-back confirms it
  const setStatusRegister2Bit = (bit: number, set: boolean, action: string) => {
    const value = withBit(state.statusRegister2, bit, set);
    setState((draft) => {
      draft.statusRegister2 = value;
    });
    return driver.setStatusRegister2(value).catch(logFailure(action));
  };

  const actions = {
    /** Target temperature in °C */
    setTargetTemp(celsius: number) {
      const value = clamp(celsius, Limits.MIN_TEMP, Limits.MAX_TEMP);
      setState((draft) => {
        draft.targetTemp = value;
      });
      writer.schedule("targetTemp", () => driver.setTargetTemperature(value));
    },
    /** Boost offset in °C; target + boost must not exceed the maximum */
    setBoostTemp(celsius: number) {
      const value = clamp(
        celsius,
        Limits.MIN_BOOST,
        Math.min(Limits.MAX_BOOST, Limits.MAX_TEMP - state.targetTemp)
      );
      setState((draft) => {
        draft.boostTemp = value;
      });
      writer.schedule("boostTemp", () => driver.setBoostTemperature(value));
    },
    setLedBrightness(value: number) {
      const brightness = clamp(
        value,
        Limits.MIN_BRIGHTNESS,
        Limits.MAX_BRIGHTNESS
      );
      setState((draft) => {
        draft.ledBrightness = brightness;
      });
      writer.schedule("ledBrightness", () =>
        driver.setLedBrightness(brightness)
      );
    },
    setAutoOffCountdown(seconds: number) {
      const value = clamp(seconds, Limits.MIN_AUTO_OFF, Limits.MAX_AUTO_OFF);
      setState((draft) => {
        draft.autoOffCountdown = value;
      });
      writer.schedule("autoOffCountdown", () =>
        driver.setAutoOffCountdown(value)
      );
    },
    async setHeater(on: boolean) {
      // Show the new state right away; the project register notification
      // confirms it
      const show = (active: boolean) =>
        setState((draft) => {
          draft.projectRegister = withBit(
            draft.projectRegister,
            ProjectRegisterBit.HEATER_ACTIVE,
            active
          );
        });
      show(on);
      try {
        await (on ? driver.heaterOn() : driver.heaterOff());
      } catch (error) {
        show(!on);
        throw error;
      }
    },
    toggleHeater: () =>
      actions
        .setHeater(!isHeaterActive(state.projectRegister))
        .catch(logFailure("heater toggle")),
    factoryReset() {
      return driver.factoryReset().catch(logFailure("factory reset"));
    },
    setVibration(enabled: boolean) {
      return setStatusRegister2Bit(
        StatusRegister2Bit.DISABLE_VIBRATION,
        !enabled,
        "vibration"
      );
    },
    setChargeLed(enabled: boolean) {
      return setStatusRegister2Bit(
        StatusRegister2Bit.DISABLE_CHARGE_LED,
        !enabled,
        "charge LED"
      );
    },
    setPermanentBluetooth(enabled: boolean) {
      // "Permanent Bluetooth" maps directly to this bit
      return setStatusRegister2Bit(
        StatusRegister2Bit.ENABLE_AUTO_BLE_SHUTDOWN,
        enabled,
        "permanent bluetooth"
      );
    },
    /** Reads the registers and runs the self-check (not on old firmware) */
    async runAnalysis(): Promise<AnalysisResult> {
      await driver.readDiagnostics();
      return analyzeCrafty({
        projectRegister: state.projectRegister,
        statusRegister2: state.statusRegister2,
        akkuStatus: state.akkuStatus ?? 0,
        akkuStatus2: state.akkuStatus2 ?? 0,
        systemStatus: state.systemStatus ?? 0,
        ledBrightness: state.ledBrightness,
        serialNumber: driver.serialNumber,
        now: new Date(),
      });
    },
    /** Lets the device beep and blink; it stops by itself after ~30 s */
    findMyDevice() {
      if (derived.isFindMyActive()) return Promise.resolve();
      return setStatusRegister2Bit(
        StatusRegister2Bit.FIND_DEVICE,
        true,
        "find my device"
      );
    },
  };

  const derived = {
    isHeaterActive: () => isHeaterActive(state.projectRegister),
    isSetpointReached: () => isSetpointReached(state.statusRegister2),
    isVibrationOn: () =>
      !hasBit(state.statusRegister2, StatusRegister2Bit.DISABLE_VIBRATION),
    isChargeLedOn: () =>
      !hasBit(state.statusRegister2, StatusRegister2Bit.DISABLE_CHARGE_LED),
    isPermanentBluetooth: () =>
      hasBit(
        state.statusRegister2,
        StatusRegister2Bit.ENABLE_AUTO_BLE_SHUTDOWN
      ),
    isFindMyActive: () =>
      hasBit(state.statusRegister2, StatusRegister2Bit.FIND_DEVICE),
  };

  return {
    state,
    actions,
    derived,
    firmwareVersion: driver.firmwareVersion,
    isOldFirmware: driver.isOldFirmware,
    isCraftyPlus: driver.isCraftyPlus,
  };
};

export type CraftyStore = ReturnType<typeof createCraftyStore>;
