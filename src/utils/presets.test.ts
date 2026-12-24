import { describe, expect, it } from "vitest";
import { DEFAULT_PRESETS, replacePreset, toPresets } from "./presets";

describe("replacePreset", () => {
  it("replaces one preset and keeps the order", () => {
    expect(replacePreset([170, 185, 195, 210], 0, 200)).toEqual([
      185, 195, 200, 210,
    ]);
  });

  it("does not add a preset twice", () => {
    expect(replacePreset([170, 185, 195, 210], 0, 195)).toEqual([
      170, 185, 195, 210,
    ]);
  });
});

it("takes only usable stored presets", () => {
  expect(toPresets([170, 180, 190, 200])).toEqual([170, 180, 190, 200]);
  expect(toPresets([170, 180])).toBeUndefined();
  expect(toPresets([170, 180, 190, 900])).toBeUndefined();
  expect(toPresets("170")).toBeUndefined();
});

it("does not take a temperature no device can reach", () => {
  // The target reads 0 until the device sent its first values
  expect(replacePreset(DEFAULT_PRESETS, 1, 0)).toEqual(DEFAULT_PRESETS);
});
