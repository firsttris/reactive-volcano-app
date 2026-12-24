import type { CraftyDriver, CraftyValues } from "../crafty/driver";
import {
  isHeaterActive,
  ProjectRegisterBit,
  StatusRegister2Bit,
  withBit,
} from "../crafty/protocol";
import { createSimulation, nextTemperature } from "./simulation";

const DEFAULTS = {
  targetTemp: 180,
  boostTemp: 15,
  ledBrightness: 80,
  autoOffCountdown: 120,
};

/** A Crafty+ that only exists in the browser */
export const createDemoCrafty = (): CraftyDriver => {
  const device = createSimulation<CraftyValues>(
    {
      ...DEFAULTS,
      currentTemp: 24,
      batteryLevel: 82,
      useHours: 17,
      projectRegister: 0,
      statusRegister2: 0,
      bleFirmwareVersion: "Demo",
      useMinutes: 30,
      autoOffRemaining: 120,
      systemStatus: 0,
      akkuStatus: 0,
      akkuStatus2: 0,
    },
    ({ currentTemp, targetTemp, projectRegister, statusRegister2 }) => {
      const heating = isHeaterActive(projectRegister);
      const next = Math.round(
        nextTemperature(currentTemp, targetTemp, heating)
      );
      return {
        currentTemp: next,
        statusRegister2: withBit(
          statusRegister2,
          StatusRegister2Bit.SETPOINT_REACHED,
          heating && next === targetTemp
        ),
      };
    }
  );
  const setHeater = (on: boolean) =>
    device.set({
      projectRegister: withBit(
        device.values().projectRegister,
        ProjectRegisterBit.HEATER_ACTIVE,
        on
      ),
    });

  return {
    ...device,
    firmwareVersion: "V03.01",
    serialNumber: "DEMO",
    isOldFirmware: false,
    isCraftyPlus: true,
    setTargetTemperature: (targetTemp) => device.set({ targetTemp }),
    setBoostTemperature: (boostTemp) => device.set({ boostTemp }),
    setLedBrightness: (ledBrightness) => device.set({ ledBrightness }),
    setAutoOffCountdown: (autoOffCountdown) => device.set({ autoOffCountdown }),
    setStatusRegister2: (statusRegister2) => device.set({ statusRegister2 }),
    heaterOn: () => setHeater(true),
    heaterOff: () => setHeater(false),
    factoryReset: () => device.set(DEFAULTS),
    readDiagnostics: async () => {},
  };
};
