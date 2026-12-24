import type { RouteSectionProps } from "@solidjs/router";
import { m } from "../paraglide/messages";
import { OfflineWorkflowArea } from "../provider/WorkflowAreaProvider";
import { buildRoute } from "../routes";
import { DeviceShell } from "./DeviceShell";
import {
  Bluetooth,
  RotateCcwClock as History,
  List as ListIcon,
  SlidersHorizontal,
} from "./icons";

/** Frame of the pages that need no device: workflows, history, settings */
export const OfflineShell = (props: RouteSectionProps) => (
  <OfflineWorkflowArea>
    <DeviceShell
      tabs={[
        {
          href: buildRoute.connect(),
          label: m.nav_connect(),
          icon: Bluetooth,
        },
        {
          href: buildRoute.offlineWorkflows(),
          label: m.workflow_title(),
          icon: ListIcon,
          alsoActiveOn: [buildRoute.path("/offline/workflows/*")],
        },
        {
          href: buildRoute.offlineHistory(),
          label: m.nav_history(),
          icon: History,
        },
        {
          href: buildRoute.offlineSettings(),
          label: m.settings_title(),
          icon: SlidersHorizontal,
        },
      ]}
    >
      {props.children}
    </DeviceShell>
  </OfflineWorkflowArea>
);
