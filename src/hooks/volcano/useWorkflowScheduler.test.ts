import { createRoot, flush } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { WorkflowStep } from "../../utils/workflowData";
import { useWorkflowScheduler } from "./useWorkflowScheduler";

// A Volcano whose temperature the tests set by hand
const volcano = vi.hoisted(() => {
  const device = {
    state: { currentTemp: 20, targetTemp: 180 },
    heating: false,
    pump: false,
    log: [] as string[],
    failSwitchOff: false,
  };
  const actions = {
    applyTargetTemp: async (celsius: number) => {
      device.state.targetTemp = celsius;
      device.log.push(`target ${celsius}`);
    },
    setHeater: async (on: boolean) => {
      device.heating = on;
      device.log.push(`heater ${on ? "on" : "off"}`);
    },
    setPump: async (on: boolean) => {
      device.pump = on;
      device.log.push(`pump ${on ? "on" : "off"}`);
    },
    switchOff: async () => {
      if (device.failSwitchOff) throw new Error("GATT error");
      if (device.pump) await actions.setPump(false);
      if (device.heating) await actions.setHeater(false);
    },
  };
  return {
    device,
    store: {
      state: device.state,
      derived: {
        isHeating: () => device.heating,
        isPumpActive: () => device.pump,
      },
      actions,
    },
  };
});

vi.mock("../../provider/VolcanoProvider", () => ({
  useVolcano: () => volcano.store,
}));

const step = (
  temperature: number,
  holdTimeInSeconds = 0,
  pumpTimeInSeconds = 5
): WorkflowStep => ({
  id: `${temperature}`,
  temperature,
  holdTimeInSeconds,
  pumpTimeInSeconds,
});

describe("useWorkflowScheduler", () => {
  const { device } = volcano;
  let dispose: () => void;

  const start = (
    steps: WorkflowStep[],
    options?: Parameters<typeof useWorkflowScheduler>[1]
  ) => {
    let scheduler!: ReturnType<typeof useWorkflowScheduler>;
    dispose = createRoot((dispose) => {
      scheduler = useWorkflowScheduler(() => steps, options);
      return dispose;
    });
    const run = scheduler.startWorkflow();
    return { scheduler, run };
  };

  beforeEach(() => {
    vi.useFakeTimers();
    // Fake timers do not reach into a worker
    vi.stubGlobal("Worker", undefined);
    device.state.currentTemp = 20;
    device.heating = false;
    device.pump = false;
    device.log = [];
    device.failSwitchOff = false;
  });

  afterEach(() => {
    dispose?.();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("heats, holds and pumps each step in order, then switches off", async () => {
    const { scheduler, run } = start([step(180, 10, 5), step(200, 0, 8)]);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(scheduler.phase()).toEqual({ type: "heating", targetTemp: 180 });
    expect(device.heating).toBe(true);

    device.state.currentTemp = 179.5;
    await vi.advanceTimersByTimeAsync(1_500);
    expect(scheduler.phase()?.type).toBe("holding");
    expect(device.pump).toBe(false);

    await vi.advanceTimersByTimeAsync(10_000);
    expect(device.pump).toBe(true);
    await vi.advanceTimersByTimeAsync(5_000);
    expect(device.pump).toBe(false);
    expect(scheduler.currentStep()).toBe(1);

    device.state.currentTemp = 200;
    await vi.advanceTimersByTimeAsync(2_500 + 8_000);
    await run;

    expect(device.log).toEqual([
      "target 180",
      "heater on",
      "pump on",
      "pump off",
      "target 200",
      "pump on",
      "pump off",
      "heater off",
    ]);
    expect(scheduler.isRunning()).toBe(false);
  });

  it("raises a step below the Volcano minimum to 40 °C", async () => {
    const { scheduler } = start([step(0)]);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(scheduler.phase()).toEqual({ type: "heating", targetTemp: 40 });
    expect(device.state.targetTemp).toBe(40);
  });

  it("stops when the heater is switched off on the device", async () => {
    const { scheduler, run } = start([step(180)]);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(device.heating).toBe(true);

    device.heating = false;
    await vi.advanceTimersByTimeAsync(3 * 1_500);
    await run;

    expect(scheduler.isRunning()).toBe(false);
    expect(device.log).not.toContain("pump on");
  });

  it("gives up if the target is not reached within 20 minutes", async () => {
    const { scheduler, run } = start([step(230)]);
    await vi.advanceTimersByTimeAsync(19 * 60_000);
    expect(scheduler.isRunning()).toBe(true);

    await vi.advanceTimersByTimeAsync(2 * 60_000);
    await run;
    expect(scheduler.isRunning()).toBe(false);
    expect(device.heating).toBe(false);
  });

  it("does not pump after being stopped during the hold", async () => {
    const { scheduler } = start([step(180, 30)]);
    device.state.currentTemp = 180;
    await vi.advanceTimersByTimeAsync(2_500);
    expect(scheduler.phase()?.type).toBe("holding");

    await scheduler.stopWorkflow();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(device.log).not.toContain("pump on");
    expect(device.heating).toBe(false);
  });

  it("pauses with the pump off and repeats the step on resume", async () => {
    const { scheduler } = start([step(180, 0, 5), step(180, 0, 20)]);
    device.state.currentTemp = 180;
    await vi.advanceTimersByTimeAsync(2_250 + 5_000 + 2_250 + 1_000);
    expect(scheduler.currentStep()).toBe(1);
    expect(device.pump).toBe(true);

    await scheduler.pauseWorkflow();
    flush();
    expect(device.pump).toBe(false);
    expect(device.heating).toBe(true);
    expect(scheduler.isPaused()).toBe(true);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(device.pump).toBe(false);

    const resumed = scheduler.resumeWorkflow();
    await vi.advanceTimersByTimeAsync(2_250 + 19_000);
    expect(device.pump).toBe(true);
    await vi.advanceTimersByTimeAsync(1_000);
    await resumed;
    flush();
    expect(device.pump).toBe(false);
    expect(device.heating).toBe(false);
    expect(scheduler.isPaused()).toBe(false);
  });

  it("reports the step when the device goes away, and continues there", async () => {
    const onInterrupted = vi.fn();
    start([step(180, 0, 5), step(180, 0, 20)], { onInterrupted });
    device.state.currentTemp = 180;
    await vi.advanceTimersByTimeAsync(2_250 + 5_000 + 1_000);
    dispose();
    expect(onInterrupted).toHaveBeenCalledExactlyOnceWith(1);

    device.log = [];
    let scheduler!: ReturnType<typeof useWorkflowScheduler>;
    dispose = createRoot((dispose) => {
      scheduler = useWorkflowScheduler(() => [step(180), step(200)], {
        pausedAtStep: 1,
      });
      return dispose;
    });
    expect(scheduler.isPaused()).toBe(true);
    scheduler.resumeWorkflow();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(device.log[0]).toBe("target 200");
  });

  it("says why it gave up", async () => {
    const onFailed = vi.fn();
    start([step(180)], { onFailed });
    await vi.advanceTimersByTimeAsync(1_000);
    device.heating = false;
    await vi.advanceTimersByTimeAsync(3 * 1_500);
    expect(onFailed).toHaveBeenCalledExactlyOnceWith("heaterOff");
  });

  it("reports when switching off fails", async () => {
    const onSwitchOffFailed = vi.fn();
    const { scheduler } = start([step(180)], { onSwitchOffFailed });
    await vi.advanceTimersByTimeAsync(1_000);
    device.failSwitchOff = true;
    await scheduler.stopWorkflow();
    expect(onSwitchOffFailed).toHaveBeenCalledOnce();
  });

  it("does not leave the pump on when started again while pumping", async () => {
    const { scheduler } = start([step(180, 0, 30)]);
    device.state.currentTemp = 180;
    await vi.advanceTimersByTimeAsync(3_000);
    expect(device.pump).toBe(true);

    scheduler.startWorkflow();
    device.state.currentTemp = 100;
    await vi.advanceTimersByTimeAsync(1_000);
    expect(scheduler.phase()?.type).toBe("heating");
    expect(device.pump).toBe(false);
  });
});
