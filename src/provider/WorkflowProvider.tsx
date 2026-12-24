import type { JSX } from "@solidjs/web";
import { createContext, useContext } from "solid-js";
import { useWorkflow } from "../hooks/volcano/useWorkflow";

/** A run that ended because the connection was lost */
interface InterruptedRun {
  workflowId: string;
  step: number;
  at: number;
}

// Later, continuing in the middle would only surprise
const INTERRUPTED_RUN_MAX_AGE_MS = 15 * 60_000;

const createWorkflows = () => {
  // Lives above the device pages, which are gone while reconnecting
  let interruptedRun: InterruptedRun | undefined;
  return {
    ...useWorkflow(),
    keepInterruptedRun(workflowId: string, step: number) {
      interruptedRun = { workflowId, step, at: Date.now() };
    },
    /** The run to continue after a reconnect; handed out once */
    takeInterruptedRun() {
      const run = interruptedRun;
      interruptedRun = undefined;
      return run && Date.now() - run.at < INTERRUPTED_RUN_MAX_AGE_MS
        ? run
        : undefined;
    },
  };
};

const WorkflowContext = createContext<ReturnType<typeof createWorkflows>>();

/** Stored Volcano workflows (IndexedDB); independent of the Bluetooth device */
export const WorkflowProvider = (props: { children: JSX.Element }) => {
  const workflows = createWorkflows();
  return <WorkflowContext value={workflows}>{props.children}</WorkflowContext>;
};

export const useWorkflowContext = () => {
  const context = useContext(WorkflowContext);
  if (!context) {
    throw new Error(
      "useWorkflowContext must be used within a WorkflowProvider"
    );
  }
  return context;
};
