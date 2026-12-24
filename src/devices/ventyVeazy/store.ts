import { createStore, onCleanup } from "solid-js";
import type { AnalysisResult } from "../shared/analysis";
import { createDebouncedWriter } from "../shared/debouncedWriter";
import type { StoreCallbacks } from "../shared/storeCallbacks";
import type { VentyVeazyDriver } from "./driver";
import {
  type AnalysisResponse,
  analyzeVentyVeazy,
  type BrightnessVibrationResponse,
  Command,
  clamp,
  type DeviceDataResponse,
  type ExtendedDataResponse,
  encodeBoostTemperature,
  encodeBoostTimeoutDisabled,
  encodeBoostVisualization,
  encodeBrightness,
  encodeFactoryReset,
  encodeFindMyDevice,
  encodeHeaterMode,
  encodeIsCelsius,
  encodePermanentBluetooth,
  encodeReadBrightnessVibration,
  encodeRequest,
  encodeSettingsBit,
  encodeSuperBoostTemperature,
  encodeTargetTemperature,
  encodeVibration,
  type FirmwareResponse,
  HeaterMode,
  Limits,
  type Response,
  SettingsBit,
  type StatusResponse,
  toDisplayOffset,
  toDisplayTemperature,
} from "./protocol";

// Temperature writes are delayed until the user stops clicking; afterwards
// polled values are ignored for a moment so the display does not jump back
// to the old value.
const WRITE_DEBOUNCE_MS = 500;
const IGNORE_POLL_AFTER_WRITE_MS = 1500;
const ANALYSIS_TIMEOUT_MS = 5000;

type DebouncedField = "targetTemp" | "boostTemp" | "superBoostTemp";

export interface VentyVeazyState {
  status: StatusResponse | null;
  firmware: FirmwareResponse | null;
  extendedData: ExtendedDataResponse | null;
  deviceData: DeviceDataResponse | null;
  brightnessVibration: BrightnessVibrationResponse | null;
  findMyDeviceActive: boolean;
}

/**
 * Reactive state for a connected Venty/Veazy. Must be called inside a Solid
 * owner (component/provider); starts the driver and unsubscribes on cleanup.
 */
export const createVentyVeazyStore = (
  driver: VentyVeazyDriver,
  { onStartFailed, onCommandFailed }: StoreCallbacks = {}
) => {
  const [state, setState] = createStore<VentyVeazyState>({
    status: null,
    firmware: null,
    extendedData: null,
    deviceData: null,
    brightnessVibration: null,
    findMyDeviceActive: false,
  });

  /**
   * Reports a change the device did not take over. The status poll brings
   * back its real state, except for brightness and vibration.
   */
  const handleFailure = (error: unknown) => {
    onCommandFailed?.(error);
    driver.send(encodeReadBrightnessVibration()).catch(() => {});
  };

  const writer = createDebouncedWriter<DebouncedField>({
    debounceMs: WRITE_DEBOUNCE_MS,
    holdAfterWriteMs: IGNORE_POLL_AFTER_WRITE_MS,
    onError: handleFailure,
  });

  // The analysis answer arrives as a notification
  let pendingAnalysis: ((response: AnalysisResponse) => void) | undefined;

  const send = (frame: ArrayBuffer) =>
    driver.send(frame).catch((error) => {
      console.error("Venty/Veazy write failed:", error);
      handleFailure(error);
    });

  const handleStatus = (status: StatusResponse) => {
    const previous = state.status;
    const next = { ...status };
    if (previous) {
      for (const field of [
        "targetTemp",
        "boostTemp",
        "superBoostTemp",
      ] as const) {
        if (writer.isHeld(field)) next[field] = previous[field];
      }
    }
    setState((draft) => {
      // Field by field, so only what changed notifies its readers
      if (draft.status) Object.assign(draft.status, next);
      else draft.status = next;
    });

    // The device leaves find-my mode once it is connected again
    if (state.findMyDeviceActive) {
      setState((draft) => {
        draft.findMyDeviceActive = false;
      });
      send(encodeRequest(Command.DEVICE_DATA));
      send(encodeReadBrightnessVibration());
    }
  };

  const handleResponse = (response: Response) => {
    switch (response.command) {
      case Command.STATUS:
        return handleStatus(response.data);
      case Command.FIRMWARE:
        return setState((draft) => {
          draft.firmware = response.data;
        });
      case Command.ANALYSIS:
        return pendingAnalysis?.(response.data);
      case Command.EXTENDED_DATA:
        return setState((draft) => {
          draft.extendedData = response.data;
        });
      case Command.DEVICE_DATA:
        return setState((draft) => {
          draft.deviceData = response.data;
        });
      case Command.BRIGHTNESS_VIBRATION:
        return setState((draft) => {
          draft.brightnessVibration = response.data;
        });
      case Command.ADVERTISING_INFO:
        return setState((draft) => {
          draft.findMyDeviceActive = response.data.findMyDeviceActive;
        });
    }
  };

  // Subscribe before starting so the answers to the init requests arrive
  const unsubscribe = driver.subscribe(handleResponse);
  driver.start().catch((error) => {
    console.error("Venty/Veazy start failed:", error);
    onStartFailed?.(error);
  });

  onCleanup(() => {
    unsubscribe();
    writer.dispose();
    pendingAnalysis = undefined;
  });

  const updateStatus = <K extends keyof StatusResponse>(
    key: K,
    value: StatusResponse[K]
  ) => {
    if (state.status)
      setState((draft) => {
        const target = draft.status;
        if (target) target[key] = value;
      });
  };

  const updateBrightnessVibration = <
    K extends keyof BrightnessVibrationResponse,
  >(
    key: K,
    value: BrightnessVibrationResponse[K]
  ) => {
    if (state.brightnessVibration) {
      setState((draft) => {
        const target = draft.brightnessVibration;
        if (target) target[key] = value;
      });
    }
  };

  const actions = {
    /** Target temperature in °C */
    setTargetTemp(celsius: number) {
      const value = clamp(celsius, Limits.MIN_TEMP, Limits.MAX_TEMP);
      updateStatus("targetTemp", value);
      writer.schedule("targetTemp", () =>
        driver.send(encodeTargetTemperature(value))
      );
    },
    /** Boost offset in °C */
    setBoostTemp(offset: number) {
      const value = clamp(offset, Limits.MIN_BOOST, Limits.MAX_BOOST);
      updateStatus("boostTemp", value);
      writer.schedule("boostTemp", () =>
        driver.send(encodeBoostTemperature(value))
      );
    },
    /** Superboost offset in °C */
    setSuperBoostTemp(offset: number) {
      const value = clamp(offset, Limits.MIN_BOOST, Limits.MAX_BOOST);
      updateStatus("superBoostTemp", value);
      writer.schedule("superBoostTemp", () =>
        driver.send(encodeSuperBoostTemperature(value))
      );
    },
    setHeaterMode(mode: number) {
      updateStatus("heaterMode", mode);
      return send(encodeHeaterMode(mode));
    },
    /** Switches the heater off; rejects if it may still be on */
    async switchOff() {
      await driver.send(encodeHeaterMode(HeaterMode.OFF));
      updateStatus("heaterMode", HeaterMode.OFF);
    },
    setIsCelsius(isCelsius: boolean) {
      updateStatus("isCelsius", isCelsius);
      return send(encodeIsCelsius(isCelsius));
    },
    setChargeCurrentOptimization(enabled: boolean) {
      updateStatus("chargeCurrentOptimization", enabled);
      return send(
        encodeSettingsBit(SettingsBit.CHARGE_CURRENT_OPTIMIZATION, enabled)
      );
    },
    setChargeVoltageLimit(enabled: boolean) {
      updateStatus("chargeVoltageLimit", enabled);
      return send(encodeSettingsBit(SettingsBit.CHARGE_VOLTAGE_LIMIT, enabled));
    },
    setBoostVisualization(enabled: boolean) {
      updateStatus("boostVisualization", enabled);
      return send(encodeBoostVisualization(enabled, driver.model));
    },
    setPermanentBluetooth(enabled: boolean) {
      updateStatus("permanentBluetooth", enabled);
      return send(encodePermanentBluetooth(enabled));
    },
    setBrightness(brightness: number) {
      const value = clamp(
        brightness,
        Limits.MIN_BRIGHTNESS,
        Limits.MAX_BRIGHTNESS
      );
      updateBrightnessVibration("brightness", value);
      return send(encodeBrightness(value));
    },
    setVibration(enabled: boolean) {
      updateBrightnessVibration("vibration", enabled);
      return send(encodeVibration(enabled));
    },
    setBoostTimeoutDisabled(disabled: boolean) {
      updateBrightnessVibration("boostTimeoutDisabled", disabled);
      return send(encodeBoostTimeoutDisabled(disabled));
    },
    async factoryReset() {
      await send(encodeFactoryReset());
      // Settings of the 0x06 frame are not part of the status poll
      await send(encodeReadBrightnessVibration());
    },
    triggerFindMyDevice() {
      return send(encodeFindMyDevice());
    },
    /** Asks the device to check itself */
    async runAnalysis(): Promise<AnalysisResult> {
      // Brightness/vibration are not part of the status poll
      await driver.send(encodeReadBrightnessVibration());
      const response = await new Promise<AnalysisResponse>(
        (resolve, reject) => {
          const timeout = setTimeout(() => {
            pendingAnalysis = undefined;
            reject(new Error("No analysis answer from the device"));
          }, ANALYSIS_TIMEOUT_MS);
          pendingAnalysis = (data) => {
            clearTimeout(timeout);
            pendingAnalysis = undefined;
            resolve(data);
          };
          driver.send(encodeRequest(Command.ANALYSIS)).catch((error) => {
            clearTimeout(timeout);
            pendingAnalysis = undefined;
            reject(error);
          });
        }
      );
      return analyzeVentyVeazy({
        analysis: response,
        status: state.status,
        brightnessVibration: state.brightnessVibration,
        serialNumber: state.deviceData?.serialNumber ?? "",
        now: new Date(),
      });
    },
  };

  const isCelsius = () => state.status?.isCelsius ?? true;

  /** Values converted to the unit the device is set to */
  const display = {
    targetTemp: () =>
      toDisplayTemperature(state.status?.targetTemp ?? 0, isCelsius()),
    boostTemp: () => toDisplayOffset(state.status?.boostTemp ?? 0, isCelsius()),
    superBoostTemp: () =>
      toDisplayOffset(state.status?.superBoostTemp ?? 0, isCelsius()),
    effectiveTemp: () => {
      const status = state.status;
      if (!status) return 0;
      let celsius = status.targetTemp;
      if (status.heaterMode === HeaterMode.BOOST) celsius += status.boostTemp;
      if (status.heaterMode === HeaterMode.SUPERBOOST) {
        celsius += status.superBoostTemp;
      }
      return toDisplayTemperature(celsius, isCelsius());
    },
  };

  return { state, actions, display, model: driver.model };
};

export type VentyVeazyStore = ReturnType<typeof createVentyVeazyStore>;
