import { m } from "../../../paraglide/messages";
import { useWorkflowArea } from "../../../provider/WorkflowAreaProvider";
import {
  formatTemperature,
  fromDisplayTemperature,
  toDisplayTemperature,
} from "../../../utils/bluetoothUtils";
import type { WorkflowStep } from "../../../utils/workflowData";
import { SettingSlider } from "../../Settings";

/** Usual range of the time sliders; files and links may hold longer times */
const USUAL_MAX_SECONDS = 60;

interface StepEditorProps {
  step: WorkflowStep;
  onChange: (step: WorkflowStep) => void;
}

/** The sliders of one step; every change is saved right away */
export const StepEditor = (props: StepEditorProps) => {
  const { isCelsius } = useWorkflowArea();
  const change = (values: Partial<WorkflowStep>) =>
    props.onChange({ ...props.step, ...values });
  const temperature = () =>
    toDisplayTemperature(props.step.temperature, isCelsius());

  return (
    <div class="border-t">
      <SettingSlider
        label={m.workflow_temperature()}
        // Steps are stored in °C, edited in the unit set on the device:
        // 5° jumps, −/+ for single degrees
        valueLabel={formatTemperature(props.step.temperature, isCelsius())}
        value={temperature()}
        min={Math.min(isCelsius() ? 150 : 300, temperature())}
        max={isCelsius() ? 230 : 446}
        step={5}
        fineTuning={{
          step: 1,
          decreaseLabel: m.temperature_decrease(),
          increaseLabel: m.temperature_increase(),
        }}
        onChange={(value) =>
          change({ temperature: fromDisplayTemperature(value, isCelsius()) })
        }
      />
      <SettingSlider
        label={m.workflow_holdTime()}
        valueLabel={`${props.step.holdTimeInSeconds} s`}
        value={props.step.holdTimeInSeconds}
        min={0}
        max={Math.max(USUAL_MAX_SECONDS, props.step.holdTimeInSeconds)}
        step={1}
        onChange={(holdTimeInSeconds) => change({ holdTimeInSeconds })}
      />
      <SettingSlider
        label={m.workflow_pumpTime()}
        valueLabel={`${props.step.pumpTimeInSeconds} s`}
        value={props.step.pumpTimeInSeconds}
        min={0}
        max={Math.max(USUAL_MAX_SECONDS, props.step.pumpTimeInSeconds)}
        step={1}
        onChange={(pumpTimeInSeconds) => change({ pumpTimeInSeconds })}
      />
    </div>
  );
};
