/** Common targets in °C, one tap away */
export const DEFAULT_PRESETS = [170, 185, 195, 210];

/** Range that every device can reach */
const MIN_PRESET = 40;
const MAX_PRESET = 230;

const isPreset = (value: unknown): value is number =>
  typeof value === "number" && value >= MIN_PRESET && value <= MAX_PRESET;

/** Stored presets, or undefined if they are unusable */
export const toPresets = (stored: unknown): number[] | undefined =>
  Array.isArray(stored) &&
  stored.length === DEFAULT_PRESETS.length &&
  stored.every(isPreset)
    ? stored
    : undefined;

/**
 * Stays in ascending order; a temperature that is already there or that no
 * device can reach changes nothing
 */
export const replacePreset = (
  presets: number[],
  index: number,
  celsius: number
) =>
  presets.includes(celsius) || !isPreset(celsius)
    ? presets
    : presets
        .map((preset, i) => (i === index ? celsius : preset))
        .sort((a, b) => a - b);
