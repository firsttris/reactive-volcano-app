import type { Component } from "solid-js";
import { TemperatureChart } from "../components/TemperatureChart";
import { HeatAndPump } from "../components/volcano/HeatAndPump";
import { ShutdownTime } from "../components/volcano/ShutdownTime";
import { Temperature } from "../components/volcano/Temperature";
import { m } from "../paraglide/messages";
import { useVolcano } from "../provider/VolcanoProvider";
import { toDisplayTemperature } from "../utils/bluetoothUtils";

export const VolcanoView: Component = () => {
  const { state, derived } = useVolcano();
  return (
    <>
      <h1 class="sr-only">{m.nav_control()}</h1>
      <ShutdownTime />
      <Temperature />
      <HeatAndPump />
      <TemperatureChart
        target={state.targetTemp}
        unit={derived.isCelsius() ? "C" : "F"}
        toDisplay={(celsius) =>
          toDisplayTemperature(celsius, derived.isCelsius())
        }
      />
    </>
  );
};
