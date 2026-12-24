import { createSignal, For, onCleanup, Show } from "solid-js";
import { cn } from "../../../lib/utils";
import { m } from "../../../paraglide/messages";
import { useVolcano } from "../../../provider/VolcanoProvider";
import { useWorkflowRunner } from "../../../provider/WorkflowRunnerProvider";
import { toDisplayTemperature } from "../../../utils/bluetoothUtils";
import { formatDuration } from "../../../utils/heatProgress";
import { Pause, Play, Square, Wind } from "../../icons";
import { Button } from "../../ui/button";

/** Floating status of the running workflow, above the tab bar */
export const RunningWorkflowBar = () => {
  const runner = useWorkflowRunner();
  const { derived } = useVolcano();
  const [now, setNow] = createSignal(Date.now());
  const timer = setInterval(() => setNow(Date.now()), 500);
  onCleanup(() => clearInterval(timer));

  const steps = () => runner.runningWorkflow()?.workflowSteps ?? [];

  const formatTemp = (celsius: number) => {
    const isCelsius = derived.isCelsius();
    return `${toDisplayTemperature(celsius, isCelsius)}°${isCelsius ? "C" : "F"}`;
  };

  const pausedText = () =>
    runner.wasInterrupted() ? m.workflow_interrupted() : m.workflow_paused();

  const phaseText = () => {
    if (runner.isPaused()) return pausedText();
    const phase = runner.phase();
    if (!phase) return "";
    if (phase.type === "heating") {
      return `${m.workflow_heatingTo()} ${formatTemp(phase.targetTemp)}`;
    }
    const seconds = Math.max(0, Math.ceil((phase.endsAt - now()) / 1000));
    const label =
      phase.type === "holding" ? m.workflow_holding() : m.workflow_pumping();
    return `${label} ${formatDuration(seconds)}`;
  };

  const phaseLabel = () => {
    if (runner.isPaused()) return `, ${pausedText()}`;
    const phase = runner.phase();
    if (!phase) return "";
    if (phase.type === "heating") {
      return `, ${m.workflow_heatingTo()} ${formatTemp(phase.targetTemp)}`;
    }
    return `, ${phase.type === "holding" ? m.workflow_holding() : m.workflow_pumping()}`;
  };

  return (
    <Show when={runner.isActive()}>
      {/* Keeps the end of the page reachable behind the floating bar */}
      <div class="h-24 shrink-0" />
      <div class="fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-20 px-4">
        <div class="fade-in-0 slide-in-from-bottom-2 mx-auto flex max-w-[calc(32rem-1.5rem)] animate-in flex-col gap-3 rounded-card border border-primary/45 bg-card/95 p-3.5 fx:shadow-[0_16px_40px_-16px_var(--glow)] fx-strong:shadow-[0_18px_56px_-14px_var(--glow)] backdrop-blur-xl">
          <div class="flex items-center gap-3">
            <span class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Wind class="size-[18px]" />
            </span>
            <div class="min-w-0 flex-1">
              <div class="truncate font-semibold text-[15px]">
                {runner.runningWorkflow()?.name}
              </div>
              <div class="truncate text-muted-foreground text-xs">
                {/* Announces the step and phase, not every tick */}
                <span role="status">
                  {m.workflow_stepOf({
                    current: runner.currentStep() + 1,
                    total: steps().length,
                  })}
                  <span class="sr-only">{phaseLabel()}</span>
                </span>
                <Show when={phaseText()}>
                  {" · "}
                  <span
                    class="font-medium text-primary-text"
                    aria-hidden="true"
                  >
                    {phaseText()}
                  </span>
                </Show>
              </div>
            </div>
            <Show
              when={runner.isPaused()}
              fallback={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={m.workflow_pause()}
                  onClick={() => runner.pause()}
                >
                  <Pause class="fill-current" />
                </Button>
              }
            >
              <Button
                size="icon"
                aria-label={m.workflow_resume()}
                onClick={() => runner.resume()}
              >
                <Play class="translate-x-px fill-current" />
              </Button>
            </Show>
            <Button
              variant="soft"
              size="icon"
              aria-label={m.common_stop()}
              onClick={() => runner.stop()}
            >
              <Square class="fill-current" />
            </Button>
          </div>
          <div
            class="grid gap-1"
            style={{
              "grid-template-columns": `repeat(${Math.max(steps().length, 1)}, minmax(0, 1fr))`,
            }}
          >
            <For each={steps()} keyed={false}>
              {(_, index) => (
                <span
                  class={cn(
                    "h-1 rounded-full bg-primary/25 transition-colors",
                    index < runner.currentStep() && "bg-primary",
                    index === runner.currentStep() &&
                      cn(
                        "bg-primary/70",
                        !runner.isPaused() && "fx:motion-safe:animate-pulse"
                      )
                  )}
                />
              )}
            </For>
          </div>
        </div>
      </div>
    </Show>
  );
};
