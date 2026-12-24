import type { ResponseListener, VentyVeazyDriver } from "../ventyVeazy/driver";
import {
  type BrightnessVibrationResponse,
  BrightnessVibrationWriteMask,
  Command,
  HeaterMode,
  SettingsBit,
  type StatusResponse,
  StatusWriteMask,
} from "../ventyVeazy/protocol";

const TICK_MS = 1_000;
// Until the demo reports the temperature as reached
const HEAT_UP_TICKS = 12;

/** The fields a status frame changes, the reverse of the encoders */
export const applyStatusFrame = (
  status: StatusResponse,
  frame: DataView
): StatusResponse => {
  const mask = frame.getUint8(1);
  const next = { ...status };
  if (mask & StatusWriteMask.TARGET_TEMPERATURE) {
    next.targetTemp = frame.getUint16(4, true) / 10;
  }
  if (mask & StatusWriteMask.BOOST) next.boostTemp = frame.getUint8(6);
  if (mask & StatusWriteMask.SUPERBOOST) {
    next.superBoostTemp = frame.getUint8(7);
  }
  if (mask & StatusWriteMask.HEATER) next.heaterMode = frame.getUint8(11);
  if (mask & StatusWriteMask.SETTINGS) {
    const value = frame.getUint8(14);
    const changed = frame.getUint8(15);
    const isSet = (bit: number) => (value & bit) !== 0;
    if (changed & SettingsBit.UNIT_FAHRENHEIT) {
      next.isCelsius = !isSet(SettingsBit.UNIT_FAHRENHEIT);
    }
    if (changed & SettingsBit.CHARGE_CURRENT_OPTIMIZATION) {
      next.chargeCurrentOptimization = isSet(
        SettingsBit.CHARGE_CURRENT_OPTIMIZATION
      );
    }
    if (changed & SettingsBit.CHARGE_VOLTAGE_LIMIT) {
      next.chargeVoltageLimit = isSet(SettingsBit.CHARGE_VOLTAGE_LIMIT);
    }
    if (changed & SettingsBit.BOOST_VISUALIZATION) {
      next.boostVisualization = isSet(SettingsBit.BOOST_VISUALIZATION);
    }
  }
  return next;
};

/** A Venty that only exists in the browser; it understands the real frames */
export const createDemoVenty = (): VentyVeazyDriver => {
  const listeners = new Set<ResponseListener>();
  let timer: ReturnType<typeof setInterval> | undefined;
  let heatingTicks = 0;
  let status: StatusResponse = {
    // The Venty does not report it
    currentTemp: 0,
    targetTemp: 185,
    boostTemp: 10,
    superBoostTemp: 20,
    batteryLevel: 82,
    autoShutdownTimer: 120,
    heaterMode: HeaterMode.OFF,
    isCharging: false,
    isCelsius: true,
    setpointReached: false,
    chargeCurrentOptimization: false,
    chargeVoltageLimit: false,
    boostVisualization: true,
    buttonChanged: false,
    permanentBluetooth: false,
  };
  let lights: BrightnessVibrationResponse = {
    brightness: 7,
    vibration: true,
    boostTimeoutDisabled: false,
  };

  const answer = (command: number) => {
    for (const listener of listeners) {
      switch (command) {
        case Command.STATUS:
          listener({ command, data: status });
          break;
        case Command.BRIGHTNESS_VIBRATION:
          listener({ command, data: lights });
          break;
        case Command.ANALYSIS:
          listener({ command, data: { errorCode: 0, errorCategory: 0 } });
          break;
        case Command.FIRMWARE:
          listener({
            command,
            data: {
              flags: 1,
              isApplicationMode: true,
              firmwareVersion: "Demo",
              bootloaderVersion: "Demo",
            },
          });
          break;
        case Command.EXTENDED_DATA:
          listener({
            command,
            data: {
              heaterRuntimeMinutes: 754,
              batteryChargingTimeMinutes: 480,
            },
          });
          break;
        case Command.DEVICE_DATA:
          listener({
            command,
            data: { serialNumber: "DEMO", colorIndex: null },
          });
          break;
      }
    }
  };

  const changeLights = (frame: DataView) => {
    const mask = frame.getUint8(1);
    lights = {
      brightness:
        mask & BrightnessVibrationWriteMask.BRIGHTNESS
          ? frame.getUint8(2)
          : lights.brightness,
      vibration:
        mask & BrightnessVibrationWriteMask.VIBRATION
          ? frame.getUint8(5) !== 0
          : lights.vibration,
      boostTimeoutDisabled:
        mask & BrightnessVibrationWriteMask.BOOST_TIMEOUT
          ? frame.getUint8(6) !== 0
          : lights.boostTimeoutDisabled,
    };
  };

  return {
    model: "VENTY",
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    async start() {
      // Like a real device, not before the caller is done
      await Promise.resolve();
      for (const command of Object.values(Command)) answer(command);
      timer = setInterval(() => {
        const heating = status.heaterMode !== HeaterMode.OFF;
        heatingTicks = heating ? heatingTicks + 1 : 0;
        status = { ...status, setpointReached: heatingTicks >= HEAT_UP_TICKS };
        answer(Command.STATUS);
      }, TICK_MS);
    },
    async send(buffer) {
      const frame = new DataView(buffer);
      const command = frame.getUint8(0);
      if (command === Command.STATUS) status = applyStatusFrame(status, frame);
      if (command === Command.BRIGHTNESS_VIBRATION) changeLights(frame);
      await Promise.resolve();
      answer(command);
    },
    async dispose() {
      clearInterval(timer);
      listeners.clear();
    },
  };
};
