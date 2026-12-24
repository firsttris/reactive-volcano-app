import { createSignal } from "solid-js";
import { DEFAULT_PRESETS, replacePreset, toPresets } from "../utils/presets";

/** Each device family keeps its own, as their ranges differ */
const FAMILIES = ["volcano", "ventyVeazy", "crafty"] as const;
export type PresetFamily = (typeof FAMILIES)[number];

const storageKey = (family: PresetFamily) => `temperaturePresets.${family}`;

const load = (family: PresetFamily) => {
  try {
    const stored = localStorage.getItem(storageKey(family));
    return (stored && toPresets(JSON.parse(stored))) || DEFAULT_PRESETS;
  } catch {
    return DEFAULT_PRESETS;
  }
};

const store = (family: PresetFamily, presets: number[]) => {
  try {
    localStorage.setItem(storageKey(family), JSON.stringify(presets));
  } catch {
    // Without storage the change lasts until the page is closed
  }
};

/** For the backup */
export const readAllPresets = () =>
  Object.fromEntries(FAMILIES.map((family) => [family, load(family)]));

/** From a backup; shown the next time a control page opens */
export const storeAllPresets = (presets: Record<string, number[]>) => {
  for (const family of FAMILIES) {
    if (presets[family]) store(family, presets[family]);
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
      store(family, next);
    },
  };
};
