import { m } from "../../paraglide/messages";
import { downloadJson } from "../../utils/files";
import {
  initialListOfWorkflows,
  type Workflow,
  type WorkflowStep,
} from "../../utils/workflowData";
import {
  parseWorkflowFile,
  type SharedWorkflow,
} from "../../utils/workflowShare";
import { useIndexedDB } from "../utils/useIndexedDB";

/** A stored workflow with fresh ids */
const withFreshIds = (workflow: SharedWorkflow): Workflow => ({
  id: crypto.randomUUID(),
  name: workflow.name,
  workflowSteps: workflow.workflowSteps.map((step) => ({
    id: crypto.randomUUID(),
    ...step,
  })),
});

/** For files: ids would clash when the file is imported again */
const withoutIds = (workflow: Workflow): SharedWorkflow => ({
  name: workflow.name,
  workflowSteps: workflow.workflowSteps.map(
    ({ temperature, holdTimeInSeconds, pumpTimeInSeconds }) => ({
      temperature,
      holdTimeInSeconds,
      pumpTimeInSeconds,
    })
  ),
});

export const useWorkflow = () => {
  const [workflowList, setWorkflowList] = useIndexedDB(
    "workflowList",
    initialListOfWorkflows
  );
  const [selectedWorkflowId, setSelectedWorkflowId] = useIndexedDB(
    "selectedWorkflowId",
    ""
  );

  /** The steps of one workflow; editors pass the id from the URL */
  const stepsOf = (workflowId: string | undefined) =>
    workflowList().find((workflow) => workflow.id === workflowId)
      ?.workflowSteps ?? [];

  const addWorkflowToList = () => {
    const newWorkflow: Workflow = {
      id: crypto.randomUUID(),
      name: m.workflow_newName(),
      workflowSteps: [],
    };
    setWorkflowList((list) => [...list, newWorkflow]);
    setSelectedWorkflowId(newWorkflow.id);
    return newWorkflow.id;
  };

  /** Changes one workflow; an unknown id changes nothing */
  const updateWorkflow = (
    workflowId: string,
    change: (workflow: Workflow) => Workflow
  ) =>
    setWorkflowList((list) =>
      list.map((workflow) =>
        workflow.id === workflowId ? change(workflow) : workflow
      )
    );

  /** Deletes the workflow and returns a function that puts it back */
  const deleteWorkflowFromList = (workflowId: string) => {
    const index = workflowList().findIndex((w) => w.id === workflowId);
    if (index === -1) return undefined;
    const deleted = workflowList()[index];
    setWorkflowList((list) => list.filter((w) => w.id !== workflowId));
    return () => {
      setWorkflowList((list) =>
        list.some((w) => w.id === deleted.id)
          ? list
          : [...list.slice(0, index), deleted, ...list.slice(index)]
      );
    };
  };

  const renameWorkflow = (workflowId: string, name: string) =>
    updateWorkflow(workflowId, (workflow) => ({ ...workflow, name }));

  const updateWorkflowStepsInList = (
    workflowId: string,
    workflowSteps: WorkflowStep[]
  ) =>
    updateWorkflow(workflowId, (workflow) => ({ ...workflow, workflowSteps }));

  /** Deletes a step and returns a function that puts only this step back */
  const deleteWorkflowStep = (workflowId: string, stepId: string) => {
    const steps = stepsOf(workflowId);
    const index = steps.findIndex((step) => step.id === stepId);
    if (index === -1) return undefined;
    const deleted = steps[index];
    const change = (update: (steps: WorkflowStep[]) => WorkflowStep[]) =>
      updateWorkflow(workflowId, (workflow) => ({
        ...workflow,
        workflowSteps: update(workflow.workflowSteps),
      }));
    change((list) => list.filter((step) => step.id !== stepId));
    return () => {
      change((list) => [
        ...list.slice(0, index),
        deleted,
        ...list.slice(index),
      ]);
    };
  };

  const editWorkflowStepInList = (workflowId: string, step: WorkflowStep) =>
    updateWorkflow(workflowId, (workflow) => ({
      ...workflow,
      workflowSteps: workflow.workflowSteps.map((existing) =>
        existing.id === step.id ? step : existing
      ),
    }));

  /** Adds a step like the last one (or a sensible first one); returns its id */
  const addNewWorkflowStep = (workflowId: string) => {
    if (!workflowList().some((w) => w.id === workflowId)) return undefined;
    const steps = stepsOf(workflowId);
    const last = steps[steps.length - 1];
    const step: WorkflowStep = {
      id: crypto.randomUUID(),
      temperature: last?.temperature ?? 185,
      holdTimeInSeconds: last?.holdTimeInSeconds ?? 0,
      pumpTimeInSeconds: last?.pumpTimeInSeconds ?? 10,
    };
    updateWorkflowStepsInList(workflowId, [...steps, step]);
    return step.id;
  };

  const exportWorkflow = (workflowId: string) => {
    const workflow = workflowList().find((w) => w.id === workflowId);
    if (!workflow) return;
    const fileName = workflow.name.replace(/[^a-z0-9]/gi, "_").toLowerCase();
    downloadJson(`${fileName}_workflow.json`, {
      ...withoutIds(workflow),
      exportedAt: new Date().toISOString(),
      version: "1.0",
    });
  };

  const exportAllWorkflows = () => {
    const now = new Date().toISOString();
    downloadJson(`all_workflows_${now.split("T")[0]}.json`, {
      workflows: sharedWorkflows(),
      exportedAt: now,
      version: "1.0",
      totalWorkflows: workflowList().length,
    });
  };

  /** All workflows as they go into a file */
  const sharedWorkflows = () => workflowList().map(withoutIds);

  const replaceWorkflows = (workflows: SharedWorkflow[]) =>
    setWorkflowList(workflows.map(withFreshIds));

  /** Adds a workflow from a file; rejects if the file is invalid */
  const importWorkflow = async (file: File) => {
    const workflow = parseWorkflowFile(JSON.parse(await file.text()));
    if (!workflow) throw new Error("Invalid workflow file");
    setWorkflowList((list) => [...list, withFreshIds(workflow)]);
  };

  /** Replaces all workflows; rejects without a change if one is invalid */
  const importAllWorkflows = async (file: File) => {
    const { workflows } = JSON.parse(await file.text());
    if (!Array.isArray(workflows)) {
      throw new Error("Invalid workflows file structure");
    }
    replaceWorkflows(
      workflows.map((data) => {
        const workflow = parseWorkflowFile(data);
        if (!workflow) throw new Error("Invalid workflow in file");
        return workflow;
      })
    );
  };

  /** Adds a workflow from a share link with fresh ids */
  const addSharedWorkflow = (shared: SharedWorkflow) => {
    setWorkflowList((list) => [...list, withFreshIds(shared)]);
  };

  return {
    stepsOf,
    selectedWorkflowId,
    setSelectedWorkflowId,
    addWorkflowToList,
    deleteWorkflowFromList,
    editWorkflowStepInList,
    workflowList,
    deleteWorkflowStep,
    addNewWorkflowStep,
    renameWorkflow,
    exportWorkflow,
    importWorkflow,
    exportAllWorkflows,
    addSharedWorkflow,
    sharedWorkflows,
    replaceWorkflows,
    importAllWorkflows,
  };
};
