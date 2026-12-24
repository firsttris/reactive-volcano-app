import { afterEach, beforeEach, expect, it, vi } from "vitest";

const load = async () => {
  // The worker is kept in the module
  vi.resetModules();
  return (await import("./backgroundTimer")).setBackgroundTimeout;
};

class FakeWorker {
  static last: FakeWorker;
  sent: { id: number; ms?: number }[] = [];
  onmessage?: (event: { data: number }) => void;
  onerror?: () => void;
  constructor() {
    FakeWorker.last = this;
  }
  postMessage(message: { id: number; ms?: number }) {
    this.sent.push(message);
  }
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("lets the worker keep the time", async () => {
  vi.stubGlobal("Worker", FakeWorker);
  const setBackgroundTimeout = await load();
  const run = vi.fn();
  setBackgroundTimeout(run, 5_000);
  const { id, ms } = FakeWorker.last.sent[0];
  expect(ms).toBe(5_000);
  FakeWorker.last.onmessage?.({ data: id });
  expect(run).toHaveBeenCalledOnce();
});

it("does not run a cancelled timer, even if the worker was faster", async () => {
  vi.stubGlobal("Worker", FakeWorker);
  const setBackgroundTimeout = await load();
  const run = vi.fn();
  const cancel = setBackgroundTimeout(run, 5_000);
  cancel();
  FakeWorker.last.onmessage?.({ data: FakeWorker.last.sent[0].id });
  expect(run).not.toHaveBeenCalled();
});

it("falls back to setTimeout when the worker fails", async () => {
  vi.stubGlobal("Worker", FakeWorker);
  const setBackgroundTimeout = await load();
  const run = vi.fn();
  setBackgroundTimeout(run, 5_000);
  await vi.advanceTimersByTimeAsync(2_000);
  FakeWorker.last.onerror?.();
  await vi.advanceTimersByTimeAsync(3_000);
  expect(run).toHaveBeenCalledOnce();
});

it("works without workers", async () => {
  vi.stubGlobal("Worker", undefined);
  const setBackgroundTimeout = await load();
  const run = vi.fn();
  setBackgroundTimeout(run, 5_000);
  await vi.advanceTimersByTimeAsync(5_000);
  expect(run).toHaveBeenCalledOnce();
});
