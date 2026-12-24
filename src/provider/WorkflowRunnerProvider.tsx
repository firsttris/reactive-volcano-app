import type { JSX } from "@solidjs/web";
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  flush,
  untrack,
  useContext,
} from "solid-js";
import { useWakeLock } from "../hooks/utils/useWakeLock";
import {
  useWorkflowScheduler,
  type WorkflowFailure,
} from "../hooks/volcano/useWorkflowScheduler";
import { m } from "../paraglide/messages";
import { useBluetooth } from "./BluetoothProvider";
import { useToast } from "./ToastProvider";
import { useVolcano } from "./VolcanoProvider";
import { useWorkflowContext } from "./WorkflowProvider";

const failureText: Record<WorkflowFailure, (name: string) => string> = {
  heaterOff: (name) => m.workflow_failedHeaterOff({ name }),
  targetNotReached: (name) => m.workflow_failedTarget({ name }),
  device: (name) => m.workflow_failedDevice({ name }),
};

const createWorkflowRunner = () => {
  const { workflowList, keepInterruptedRun, takeInterruptedRun } =
    useWorkflowContext();
  const { state, actions, derived } = useVolcano();
  const showToast = useToast();
  const { isDemo } = useBluetooth();
  const demo = untrack(isDemo);
  const cutOff = demo ? undefined : takeInterruptedRun();
  // Without a device the workflow may have been deleted or replaced
  const interrupted = untrack(workflowList).some(
    (workflow) => workflow.id === cutOff?.workflowId
  )
    ? cutOff
    : undefined;
  // For the cleanup, where signals are no place to read from
  let runningId = interrupted?.workflowId;
  const [runningWorkflowId, setRunningWorkflowId] = createSignal(
    interrupted?.workflowId
  );
  // Only the run that was cut off, not one paused by hand later
  const [wasInterrupted, setWasInterrupted] = createSignal(!!interrupted);

  const runningWorkflow = createMemo(() =>
    workflowList().find((workflow) => workflow.id === runningWorkflowId())
  );

  const reportSwitchOffFailure = () =>
    showToast({
      message: m.device_switchOffFailed(),
      actionLabel: m.connect_retry(),
      onAction: () => actions.switchOff().catch(reportSwitchOffFailure),
      persistent: true,
    });

  const scheduler = useWorkflowScheduler(
    () => runningWorkflow()?.workflowSteps ?? [],
    {
      pausedAtStep: interrupted?.step,
      onFailed: (reason) =>
        showToast({
          message: failureText[reason](runningWorkflow()?.name ?? ""),
        }),
      onSwitchOffFailed: reportSwitchOffFailure,
      onPumpOverrun: (seconds) =>
        showToast({ message: m.workflow_pumpOverrun({ seconds }) }),
      onInterrupted: (step) => {
        // A demo must not be continued on a real device
        if (runningId && !demo) keepInterruptedRun(runningId, step);
      },
    }
  );
  // The connection may have been lost with the pump on; nobody is counting
  // its time anymore
  createEffect(
    () => state.loaded,
    (loaded) => {
      if (!loaded || !interrupted || !derived.isPumpActive()) return;
      actions.setPump(false).catch(reportSwitchOffFailure);
    }
  );

  // Keep the screen on while a workflow runs (LiveSessionProvider covers
  // heating)
  useWakeLock(scheduler.isRunning);

  const start = async (workflowId: string) => {
    runningId = workflowId;
    setRunningWorkflowId(workflowId);
    setWasInterrupted(false);
    // The scheduler reads the steps through runningWorkflow right away
    flush();
    await scheduler.startWorkflow();
  };

  const resume = async () => {
    setWasInterrupted(false);
    await scheduler.resumeWorkflow();
  };

  const isActive = () => scheduler.isRunning() || scheduler.isPaused();

  return {
    start,
    resume,
    pause: scheduler.pauseWorkflow,
    /** Ends the run and switches heater and pump off */
    stop: scheduler.stopWorkflow,
    /** Ends the run without touching the device */
    cancel: scheduler.cancelWorkflow,
    runningWorkflow,
    /** Whether this workflow is the one that runs or is paused */
    isActiveWorkflow: (workflowId: string) =>
      isActive() && runningWorkflowId() === workflowId,
    isActive,
    isPaused: scheduler.isPaused,
    wasInterrupted,
    currentStep: scheduler.currentStep,
    phase: scheduler.phase,
  };
};

export type WorkflowRunner = ReturnType<typeof createWorkflowRunner>;

const WorkflowRunnerContext = createContext<WorkflowRunner>();

/**
 * Runs one workflow at a time. Lives above the routes so a running workflow
 * keeps going while its steps are being edited.
 */
export const WorkflowRunnerProvider = (props: { children: JSX.Element }) => {
  const runner = createWorkflowRunner();
  return (
    <WorkflowRunnerContext value={runner}>
      {props.children}
    </WorkflowRunnerContext>
  );
};

export const useWorkflowRunner = () => {
  const context = useContext(WorkflowRunnerContext);
  if (!context) {
    throw new Error(
      "useWorkflowRunner must be used within a WorkflowRunnerProvider"
    );
  }
  return context;
};
