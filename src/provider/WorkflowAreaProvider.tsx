import type { JSX } from "@solidjs/web";
import { type Accessor, createContext, useContext } from "solid-js";
import { buildRoute } from "../routes";
import { readLastUnitIsCelsius } from "../utils/lastUnit";
import { useVolcano } from "./VolcanoProvider";
import {
  useWorkflowRunner,
  type WorkflowRunner,
} from "./WorkflowRunnerProvider";

/** Where the workflow pages are shown: on a Volcano or without a device */
interface WorkflowArea {
  isCelsius: Accessor<boolean>;
  /** Null without a device: workflows can be edited, but not run */
  runner: WorkflowRunner | null;
  overviewRoute: string;
  stepsRoute: (workflowId: string) => string;
}

const WorkflowAreaContext = createContext<WorkflowArea>();

export const VolcanoWorkflowArea = (props: { children: JSX.Element }) => {
  const { derived } = useVolcano();
  const area: WorkflowArea = {
    isCelsius: derived.isCelsius,
    runner: useWorkflowRunner(),
    overviewRoute: buildRoute.volcanoWorkflows(),
    stepsRoute: buildRoute.workflowList,
  };
  return (
    <WorkflowAreaContext value={area}>{props.children}</WorkflowAreaContext>
  );
};

export const OfflineWorkflowArea = (props: { children: JSX.Element }) => {
  const area: WorkflowArea = {
    isCelsius: readLastUnitIsCelsius,
    runner: null,
    overviewRoute: buildRoute.offlineWorkflows(),
    stepsRoute: buildRoute.offlineWorkflow,
  };
  return (
    <WorkflowAreaContext value={area}>{props.children}</WorkflowAreaContext>
  );
};

export const useWorkflowArea = () => useContext(WorkflowAreaContext);
