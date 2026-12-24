import { useNavigate, useParams } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { createSignal, For, Show } from "solid-js";
import { cn } from "../../../lib/utils";
import { m } from "../../../paraglide/messages";
import { useToast } from "../../../provider/ToastProvider";
import { useWorkflowArea } from "../../../provider/WorkflowAreaProvider";
import { useWorkflowContext } from "../../../provider/WorkflowProvider";
import { formatTemperature } from "../../../utils/bluetoothUtils";
import { formatDuration } from "../../../utils/heatProgress";
import { stepSeconds } from "../../../utils/workflowData";
import { Check, ChevronDown, Plus, Trash as Trash2 } from "../../icons";
import { Button } from "../../ui/button";
import { Card } from "../../ui/card";
import { EditorHeader } from "./EditorHeader";
import { StepEditor } from "./StepEditor";

const StepValue = (props: { label: string; children: JSX.Element }) => (
  <span class="flex min-w-0 flex-col gap-0.5">
    <span class="truncate text-[11px] text-muted-foreground">
      {props.label}
    </span>
    <span class="font-semibold text-sm tabular-nums">{props.children}</span>
  </span>
);

export const WorkflowList = () => {
  const {
    stepsOf,
    workflowList,
    updateWorkflowStepsInList,
    addNewWorkflowStep,
    editWorkflowStepInList,
  } = useWorkflowContext();
  const { isCelsius, overviewRoute } = useWorkflowArea();
  const [openStepId, setOpenStepId] = createSignal<string>();
  // Not destructured, so the page follows a change of the route
  const params = useParams();
  const workflowId = () => params.workflowListId ?? "";
  const navigate = useNavigate();
  const showToast = useToast();

  // Always the workflow in the URL, never just the selected one
  const workflowSteps = () => stepsOf(workflowId());
  const workflowName = () =>
    workflowList().find((item) => item.id === workflowId())?.name;
  const backToWorkflows = () => navigate(overviewRoute);

  const subtitle = () => {
    const name = workflowName();
    if (!name || workflowSteps().length === 0) return name;
    const duration = formatDuration(stepSeconds(workflowSteps()));
    return `${name} · ${m.workflow_duration({ duration })}`;
  };

  const toggleStep = (stepId: string) =>
    setOpenStepId((open) => (open === stepId ? undefined : stepId));

  const addStep = () => setOpenStepId(addNewWorkflowStep(workflowId()));

  // Changes are saved right away; a deleted step can be put back
  const deleteStep = (stepId: string, number: number) => {
    const id = workflowId();
    const before = workflowSteps();
    updateWorkflowStepsInList(
      id,
      before.filter((step) => step.id !== stepId)
    );
    showToast({
      message: m.workflow_stepDeleted({ number }),
      actionLabel: m.common_undo(),
      onAction: () => updateWorkflowStepsInList(id, before),
    });
  };

  return (
    <>
      <EditorHeader
        title={m.workflow_editSteps()}
        subtitle={subtitle()}
        onBack={backToWorkflows}
      />

      <Show
        when={workflowSteps().length > 0}
        fallback={
          <div class="rounded-card border border-dashed px-6 py-12 text-center text-muted-foreground text-sm">
            {m.workflow_noSteps()}
          </div>
        }
      >
        <ol class="grid gap-2.5">
          {/* By id: an edited step is a new object, its sliders stay */}
          <For each={workflowSteps()} keyed={(step) => step.id}>
            {(step, index) => {
              const isOpen = () => openStepId() === step().id;
              return (
                <li>
                  <Card class="overflow-hidden">
                    <div class="flex items-center gap-1 p-2">
                      <button
                        type="button"
                        aria-expanded={isOpen() ? "true" : "false"}
                        class="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1.5 text-left transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                        onClick={() => toggleStep(step().id)}
                      >
                        <span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft font-semibold text-primary-text text-sm tabular-nums">
                          <span aria-hidden="true">{index() + 1}</span>
                          <span class="sr-only">
                            {m.workflow_editStepNumber({ number: index() + 1 })}
                          </span>
                        </span>
                        <span class="grid min-w-0 flex-1 grid-cols-[1.35fr_1fr_1fr] gap-1.5">
                          <StepValue label={m.workflow_temperature()}>
                            {formatTemperature(step().temperature, isCelsius())}
                          </StepValue>
                          <StepValue label={m.workflow_holdTime()}>
                            {step().holdTimeInSeconds} s
                          </StepValue>
                          <StepValue label={m.workflow_pumpTime()}>
                            {step().pumpTimeInSeconds} s
                          </StepValue>
                        </span>
                        <ChevronDown
                          class={cn(
                            "size-4 shrink-0 text-muted-foreground transition-transform",
                            isOpen() && "rotate-180"
                          )}
                        />
                      </button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        class="hover:text-destructive"
                        aria-label={m.workflow_deleteStep()}
                        onClick={() => deleteStep(step().id, index() + 1)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                    <Show when={isOpen()}>
                      <StepEditor
                        step={step()}
                        onChange={(changed) =>
                          editWorkflowStepInList(workflowId(), changed)
                        }
                      />
                    </Show>
                  </Card>
                </li>
              );
            }}
          </For>
        </ol>
      </Show>

      <div class="grid grid-cols-2 gap-2 pt-1">
        <Button variant="secondary" onClick={addStep}>
          <Plus />
          {m.workflow_addStep()}
        </Button>
        <Button onClick={backToWorkflows}>
          <Check />
          {m.common_done()}
        </Button>
      </div>
    </>
  );
};
