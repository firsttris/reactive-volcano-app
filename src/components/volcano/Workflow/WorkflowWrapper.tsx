import { type RouteSectionProps, useNavigate } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { createEffect, onSettled } from "solid-js";
import { m } from "../../../paraglide/messages";
import { useBluetooth } from "../../../provider/BluetoothProvider";
import { LiveSessionProvider } from "../../../provider/LiveSessionProvider";
import { useVolcano, VolcanoProvider } from "../../../provider/VolcanoProvider";
import { VolcanoWorkflowArea } from "../../../provider/WorkflowAreaProvider";
import {
  useWorkflowRunner,
  WorkflowRunnerProvider,
} from "../../../provider/WorkflowRunnerProvider";
import { buildRoute } from "../../../routes";
import { getHeatStatus } from "../../../utils/heatProgress";
import { ConnectionState } from "../../../utils/uuids";
import { getPendingWorkflowCode } from "../../../utils/workflowShare";
import { DeviceShell } from "../../DeviceShell";
import {
  RotateCcwClock as History,
  List as ListIcon,
  SlidersHorizontal,
  Thermometer,
} from "../../icons";
import { RunningWorkflowBar } from "./RunningWorkflowBar";

const VolcanoLiveSession = (props: { children: JSX.Element }) => {
  const { state, derived } = useVolcano();
  return (
    <LiveSessionProvider
      reading={() => ({
        current: state.currentTemp,
        target: state.targetTemp,
        heating: derived.isHeating(),
        reached:
          getHeatStatus(
            state.currentTemp,
            state.targetTemp,
            derived.isHeating()
          ) === "reached",
        pumping: derived.isPumpActive(),
        ready: state.loaded,
        isCelsius: derived.isCelsius(),
      })}
    >
      {props.children}
    </LiveSessionProvider>
  );
};

const VolcanoShell = (props: { children: JSX.Element }) => {
  const { actions, derived } = useVolcano();
  const runner = useWorkflowRunner();
  const switchOff = async () => {
    runner.cancel();
    await actions.switchOff();
  };
  return (
    <DeviceShell
      device={{
        isRunning:
          runner.isActive() || derived.isHeating() || derived.isPumpActive(),
        switchOff,
      }}
      tabs={[
        {
          href: buildRoute.volcanoRoot(),
          label: m.nav_control(),
          icon: Thermometer,
        },
        {
          href: buildRoute.volcanoWorkflows(),
          label: m.workflow_title(),
          icon: ListIcon,
          alsoActiveOn: [buildRoute.path("/device/volcano/workflow/*")],
        },
        {
          href: buildRoute.volcanoHistory(),
          label: m.nav_history(),
          icon: History,
        },
        {
          href: buildRoute.volcanoSettings(),
          label: m.settings_title(),
          icon: SlidersHorizontal,
        },
      ]}
    >
      {props.children}
      <RunningWorkflowBar />
    </DeviceShell>
  );
};

/**
 * Wrapper for all Volcano routes: provides the device store, workflows and
 * the workflow runner, whose status bar stays visible on every Volcano page
 */
export const WorkflowWrapper = (props: RouteSectionProps) => {
  const navigate = useNavigate();
  const { connectionState } = useBluetooth();

  // Redirect to connect page if not connected
  createEffect(connectionState, (state) => {
    if (
      state === ConnectionState.NOT_CONNECTED ||
      state === ConnectionState.RECONNECTING ||
      state === ConnectionState.CONNECTION_FAILED
    ) {
      navigate(buildRoute.root());
    }
  });

  // Opened from a share link: go straight to the import
  onSettled(() => {
    if (getPendingWorkflowCode()) navigate(buildRoute.volcanoWorkflows());
  });

  return (
    <VolcanoProvider>
      <WorkflowRunnerProvider>
        <VolcanoLiveSession>
          <VolcanoWorkflowArea>
            <VolcanoShell>{props.children}</VolcanoShell>
          </VolcanoWorkflowArea>
        </VolcanoLiveSession>
      </WorkflowRunnerProvider>
    </VolcanoProvider>
  );
};
