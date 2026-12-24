import { Limits } from "../../devices/volcano/protocol";
import { m } from "../../paraglide/messages";
import { useVolcano } from "../../provider/VolcanoProvider";
import {
  stepTemperature,
  toDisplayTemperature,
} from "../../utils/bluetoothUtils";
import { TargetStepper } from "../TemperatureControls";
import { TemperatureDisplay } from "../TemperatureDisplay";
import { TemperatureGauge } from "../TemperatureGauge";
import { TemperaturePresets } from "../TemperaturePresets";

export const Temperature = () => {
  const { state, actions, derived } = useVolcano();
  const isCelsius = derived.isCelsius;
  const unit = () => (isCelsius() ? "C" : "F");

  // The Volcano always reports °C, so convert for display in Fahrenheit mode
  const toDisplayUnit = (celsius: number) =>
    toDisplayTemperature(celsius, isCelsius());

  const step = (change: number) =>
    actions.setTargetTemp(
      stepTemperature(state.targetTemp, change, isCelsius())
    );

  return (
    <>
      <TemperatureGauge
        current={state.currentTemp}
        target={state.targetTemp}
        min={Limits.MIN_TEMP}
        max={Limits.MAX_TEMP}
        heating={derived.isHeating()}
        minLabel={`${toDisplayUnit(Limits.MIN_TEMP)}°`}
        maxLabel={`${toDisplayUnit(Limits.MAX_TEMP)}°`}
        targetLabel={`${toDisplayUnit(state.targetTemp)} °${unit()}`}
      >
        <TemperatureDisplay
          value={toDisplayUnit(state.currentTemp)}
          unit={unit()}
          raisedUnit
        />
      </TemperatureGauge>

      <TargetStepper
        label={m.temperature_target()}
        onDecrease={() => step(-1)}
        onIncrease={() => step(1)}
        canDecrease={state.targetTemp > Limits.MIN_TEMP}
        canIncrease={state.targetTemp < Limits.MAX_TEMP}
      >
        <TemperatureDisplay
          value={toDisplayUnit(state.targetTemp)}
          unit={unit()}
        />
      </TargetStepper>

      <TemperaturePresets
        family="volcano"
        target={state.targetTemp}
        isCelsius={isCelsius()}
        onSelect={actions.setTargetTemp}
      />
    </>
  );
};
