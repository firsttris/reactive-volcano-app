import { withBit } from "../crafty/protocol";
import type { VolcanoDriver, VolcanoValues } from "../volcano/driver";
import {
  hasBit,
  Register1Bit,
  Register2Bit,
  Register3Bit,
} from "../volcano/protocol";
import { createSimulation, nextTemperature } from "./simulation";

/** A Volcano that only exists in the browser */
export const createDemoVolcano = (): VolcanoDriver => {
  const device = createSimulation<VolcanoValues>(
    {
      targetTemp: 185,
      currentTemp: 24,
      register1: 0,
      register2: 0,
      register3: 0,
      autoOffRemaining: 1800,
      shutoffTime: 1800,
      brightness: 70,
      heatingHours: 42,
      heatingMinutes: 12,
    },
    ({ currentTemp, targetTemp, register1 }) => ({
      currentTemp: Math.round(
        nextTemperature(
          currentTemp,
          targetTemp,
          hasBit(register1, Register1Bit.HEATER)
        )
      ),
    })
  );
  const setBit = (
    register: "register1" | "register2" | "register3",
    bit: number,
    on: boolean
  ) => device.set({ [register]: withBit(device.values()[register], bit, on) });

  return {
    ...device,
    info: {
      serialNumber: "DEMO",
      firmwareVersion: "Demo",
      bleFirmwareVersion: "Demo",
    },
    setTargetTemperature: (targetTemp) => device.set({ targetTemp }),
    heaterOn: () => setBit("register1", Register1Bit.HEATER, true),
    heaterOff: () => setBit("register1", Register1Bit.HEATER, false),
    pumpOn: () => setBit("register1", Register1Bit.PUMP, true),
    pumpOff: () => setBit("register1", Register1Bit.PUMP, false),
    setShutoffTime: (shutoffTime) => device.set({ shutoffTime }),
    setBrightness: (brightness) => device.set({ brightness }),
    setVibration: (on) =>
      setBit("register3", Register3Bit.VIBRATION_DISABLED, !on),
    setDisplayOnCooling: (on) =>
      setBit("register2", Register2Bit.DISPLAY_ON_COOLING_DISABLED, !on),
    setFahrenheit: (on) => setBit("register2", Register2Bit.FAHRENHEIT, on),
    readDiagnostics: async () => ({ history1: "", history2: "" }),
  };
};
