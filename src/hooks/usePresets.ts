import { createSignal } from "solid-js";
import { DEFAULT_PRESETS, replacePreset, toPresets } from "../utils/presets";

/** Each device family keeps its own, as their ranges differ */
export type PresetFamily = "volcano" | "ventyVeazy" | "crafty";

const storageKey = (family: PresetFamily) => `temperaturePresets.${family}`;

const load = (family: PresetFamily) => {
  try {
    const stored = localStorage.getItem(storageKey(family));
    return (stored && toPresets(JSON.parse(stored))) || DEFAULT_PRESETS;
  } catch {
    return DEFAULT_PRESETS;
  }
};

/** The temperature presets of a device family, in °C, kept in the browser */
export const usePresets = (family: PresetFamily) => {
  const [presets, setPresets] = createSignal(load(family));
  return {
    presets,
    /** Puts another temperature in the place of a preset */
    replace(index: number, celsius: number) {
      const next = replacePreset(presets(), index, celsius);
      setPresets(next);
      try {
        localStorage.setItem(storageKey(family), JSON.stringify(next));
      } catch {
        // Without storage the change lasts until the page is closed
      }
    },
  };
};
