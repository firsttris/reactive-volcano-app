import { type Accessor, createSignal, onCleanup } from "solid-js";
import { clamp, Limits } from "../../devices/volcano/protocol";
import { useVolcano } from "../../provider/VolcanoProvider";
import { setBackgroundTimeout } from "../../utils/backgroundTimer";
import type { WorkflowStep } from "../../utils/workflowData";

// The pump always runs for at least this long
const MIN_PUMP_TIME_MS = 500;
const TEMP_CHECK_INTERVAL_MS = 1_500;
// Heating up from cold takes a few minutes; far longer means something's off
const MAX_HEATING_TIME_MS = 20 * 60_000;
// Checks in a row with the heater off before the run counts as interrupted;
// the register may lag behind right after switching it on
const HEATER_OFF_CHECKS = 3;
// A pump phase that took this much longer was held up in the background
const OVERRUN_TOLERANCE_MS = 2_000;

export type WorkflowPhase =
  | { type: "heating"; targetTemp: number }
  | { type: "holding" | "pumping"; endsAt: number };

/** Why a run ended by itself */
export type WorkflowFailure = "heaterOff" | "targetNotReached" | "device";

type RunStatus = "idle" | "running" | "paused";

class WorkflowCancelledError extends Error {
  constructor() {
    super("Workflow cancelled");
  }
}

/** The heater went off or the target was not reached in time */
class WorkflowInterruptedError extends Error {
  constructor(readonly reason: WorkflowFailure) {
    super(`Workflow interrupted: ${reason}`);
  }
}

interface SchedulerOptions {
  /** Start paused at this step, to continue a run the connection cut off */
  pausedAtStep?: number;
  onFailed?: (reason: WorkflowFailure) => void;
  /** Heater or pump could not be switched off */
  onSwitchOffFailed?: () => void;
  /** The pump ran longer than planned */
  onPumpOverrun?: (seconds: number) => void;
  /** The device went away during a run, at this step */
  onInterrupted?: (step: number) => void;
}

export const useWorkflowScheduler = (
  getWorkflowSteps: Accessor<WorkflowStep[]>,
  options: SchedulerOptions = {}
) => {
  // Counted here: the signals only show the state, and a read right after a
  // write would still see the old value until the next flush
  let step = options.pausedAtStep ?? 0;
  let runStatus: RunStatus =
    options.pausedAtStep === undefined ? "idle" : "paused";
  const [currentStep, setCurrentStep] = createSignal(step);
  const [status, setStatus] = createSignal<RunStatus>(runStatus);
  const [phase, setPhase] = createSignal<WorkflowPhase>();

  const { state, actions, derived } = useVolcano();

  // Each run gets its own id; stopping invalidates the running one
  let runId = 0;
  const pendingCancels = new Set<() => void>();

  const cancelRun = () => {
    runId++;
    for (const cancel of pendingCancels) cancel();
    pendingCancels.clear();
  };

  const ensureActive = (id: number) => {
    if (id !== runId) throw new WorkflowCancelledError();
  };

  const goTo = (nextStatus: RunStatus, nextStep: number) => {
    runStatus = nextStatus;
    step = nextStep;
    setStatus(nextStatus);
    setCurrentStep(nextStep);
    if (nextStatus !== "running") setPhase(undefined);
  };

  onCleanup(() => {
    cancelRun();
    if (runStatus !== "idle") options.onInterrupted?.(step);
  });

  const delayFor = (ms: number) =>
    new Promise<void>((resolve, reject) => {
      const clear = setBackgroundTimeout(() => {
        pendingCancels.delete(cancel);
        resolve();
      }, ms);
      const cancel = () => {
        clear();
        reject(new WorkflowCancelledError());
      };
      pendingCancels.add(cancel);
    });

  // Waits until the temperature is within ±1 °C of the step's target. Gives
  // up if the heater is switched off (on the device or in the app) or the
  // target is not reached in time, instead of waiting forever.
  const waitForTarget = async (targetTemp: number) => {
    const startedAt = Date.now();
    let heaterOffChecks = 0;
    while (true) {
      await delayFor(TEMP_CHECK_INTERVAL_MS);
      if (Math.abs(state.currentTemp - targetTemp) <= 1) return;
      heaterOffChecks = derived.isHeating() ? 0 : heaterOffChecks + 1;
      if (heaterOffChecks >= HEATER_OFF_CHECKS) {
        throw new WorkflowInterruptedError("heaterOff");
      }
      if (Date.now() - startedAt > MAX_HEATING_TIME_MS) {
        throw new WorkflowInterruptedError("targetNotReached");
      }
    }
  };

  const executeWorkflowStep = async (
    workflowStep: WorkflowStep,
    id: number
  ) => {
    // The device only accepts temperatures within its limits
    const targetTemp = clamp(
      workflowStep.temperature,
      Limits.MIN_TEMP,
      Limits.MAX_TEMP
    );
    setPhase({ type: "heating", targetTemp });
    await actions.applyTargetTemp(targetTemp);
    ensureActive(id);

    // Wait a bit before turning on heat
    await delayFor(750);

    if (!derived.isHeating()) {
      await actions.setHeater(true);
      ensureActive(id);
    }

    await waitForTarget(targetTemp);

    // Hold time (wait before activating pump)
    if (workflowStep.holdTimeInSeconds > 0) {
      const holdTimeMs = workflowStep.holdTimeInSeconds * 1000;
      setPhase({ type: "holding", endsAt: Date.now() + holdTimeMs });
      await delayFor(holdTimeMs);
    }

    const pumpTimeMs = Math.max(
      MIN_PUMP_TIME_MS,
      workflowStep.pumpTimeInSeconds * 1000
    );
    if (!derived.isPumpActive()) {
      await actions.setPump(true);
      ensureActive(id);
    }

    // Wait for pump time, then turn off
    const pumpEndsAt = Date.now() + pumpTimeMs;
    setPhase({ type: "pumping", endsAt: pumpEndsAt });
    await delayFor(pumpTimeMs);
    const overrun = Date.now() - pumpEndsAt;

    if (derived.isPumpActive()) {
      await actions.setPump(false);
      ensureActive(id);
    }
    if (overrun > OVERRUN_TOLERANCE_MS) {
      options.onPumpOverrun?.(Math.round(overrun / 1000));
    }
  };

  const runFrom = async (firstStep: number) => {
    cancelRun();
    const id = runId;
    goTo("running", firstStep);
    try {
      while (step < getWorkflowSteps().length) {
        await executeWorkflowStep(getWorkflowSteps()[step], id);
        ensureActive(id);
        goTo("running", step + 1);
      }
      await stopWorkflow();
    } catch (error) {
      if (error instanceof WorkflowCancelledError || id !== runId) return;
      // Interrupted or failed: switch everything off rather than wait
      console.error("Workflow error:", error);
      options.onFailed?.(
        error instanceof WorkflowInterruptedError ? error.reason : "device"
      );
      await stopWorkflow();
    }
  };

  const startWorkflow = async () => {
    if (getWorkflowSteps().length === 0) return;
    if (runStatus === "running") {
      // The pump of the replaced run must not stay on while heating up
      const pausing = pauseWorkflow();
      const id = runId;
      await pausing;
      // Stopped or started again meanwhile
      if (id !== runId) return;
    }
    await runFrom(0);
  };

  /** Interrupts the step at once: the pump goes off, the heater stays on */
  const pauseWorkflow = async () => {
    if (runStatus !== "running") return;
    cancelRun();
    goTo("paused", step);
    if (!derived.isPumpActive()) return;
    try {
      await actions.setPump(false);
    } catch (error) {
      console.error("Switching the pump off failed:", error);
      options.onSwitchOffFailed?.();
    }
  };

  /** Repeats the interrupted step from its beginning */
  const resumeWorkflow = async () => {
    if (runStatus === "paused") await runFrom(step);
  };

  /** Ends the run, leaving heater and pump as they are */
  const cancelWorkflow = () => {
    cancelRun();
    goTo("idle", 0);
  };

  const stopWorkflow = async () => {
    cancelWorkflow();
    try {
      await actions.switchOff();
    } catch (error) {
      console.error("Switching off failed:", error);
      options.onSwitchOffFailed?.();
    }
  };

  return {
    startWorkflow,
    pauseWorkflow,
    resumeWorkflow,
    stopWorkflow,
    cancelWorkflow,
    currentStep,
    isRunning: () => status() === "running",
    isPaused: () => status() === "paused",
    phase,
  };
};
