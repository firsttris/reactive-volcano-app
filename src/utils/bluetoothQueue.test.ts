import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createBluetoothQueue } from "./bluetoothQueue";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

it("fails a hanging operation and runs the ones behind it", async () => {
  const { queue, onStall } = createBluetoothQueue(1_000);
  const stalled = vi.fn();
  onStall(stalled);

  const hanging = queue.add(() => new Promise<void>(() => {}));
  const failure = expect(hanging).rejects.toThrow();
  const heaterOff = vi.fn(async () => {});
  const next = queue.add(heaterOff);

  await vi.advanceTimersByTimeAsync(1_000);
  await failure;
  await next;
  expect(heaterOff).toHaveBeenCalledOnce();
  expect(stalled).toHaveBeenCalledOnce();
});

it("does not take an ordinary failure for a stall", async () => {
  const { queue, onStall } = createBluetoothQueue(1_000);
  const stalled = vi.fn();
  onStall(stalled);
  await expect(
    queue.add(async () => {
      throw new Error("GATT error");
    })
  ).rejects.toThrow("GATT error");
  expect(stalled).not.toHaveBeenCalled();
});
