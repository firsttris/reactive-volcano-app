import { createSignal, For, Show } from "solid-js";
import { type PresetFamily, usePresets } from "../hooks/usePresets";
import { cn } from "../lib/utils";
import { m } from "../paraglide/messages";
import {
  formatTemperature,
  toDisplayTemperature,
} from "../utils/bluetoothUtils";
import { Check, Pencil } from "./icons";
import { Button } from "./ui/button";

interface TemperaturePresetsProps {
  family: PresetFamily;
  /** Current target in °C */
  target: number;
  isCelsius: boolean;
  onSelect: (celsius: number) => void;
}

/**
 * Four targets, one tap away. While editing, a tap puts the current target
 * in the place of a preset.
 */
export const TemperaturePresets = (props: TemperaturePresetsProps) => {
  // Read once on purpose: a page belongs to one device family
  const { presets, replace } = usePresets(props.family);
  const [editing, setEditing] = createSignal(false);

  const isCurrent = (celsius: number) =>
    toDisplayTemperature(celsius, props.isCelsius) ===
    toDisplayTemperature(props.target, props.isCelsius);

  const handleClick = (celsius: number, index: number) => {
    if (!editing()) return props.onSelect(celsius);
    replace(index, props.target);
    setEditing(false);
  };

  return (
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-2">
        <fieldset class="grid min-w-0 flex-1 grid-cols-4 gap-2">
          <legend class="sr-only">{m.temperature_presets()}</legend>
          <For each={presets()} keyed={false}>
            {(celsius, index) => (
              <button
                type="button"
                aria-pressed={isCurrent(celsius()) ? "true" : "false"}
                onClick={() => handleClick(celsius(), index)}
                class={cn(
                  "h-9 rounded-[10px] border font-medium text-[13px] text-muted-foreground tabular-nums transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
                  isCurrent(celsius()) &&
                    "border-primary/50 bg-primary-soft text-foreground",
                  editing() && "border-primary border-dashed text-foreground"
                )}
              >
                {toDisplayTemperature(celsius(), props.isCelsius)}°
              </button>
            )}
          </For>
        </fieldset>
        <Button
          variant="ghost"
          size="icon-sm"
          class="text-muted-foreground"
          aria-pressed={editing() ? "true" : "false"}
          aria-label={m.temperature_editPresets()}
          onClick={() => setEditing((value) => !value)}
        >
          <Show when={editing()} fallback={<Pencil />}>
            <Check />
          </Show>
        </Button>
      </div>
      <Show when={editing()}>
        <p role="status" class="mx-1 text-muted-foreground text-xs">
          {m.temperature_editPresetsHint({
            temperature: formatTemperature(props.target, props.isCelsius),
          })}
        </p>
      </Show>
    </div>
  );
};
