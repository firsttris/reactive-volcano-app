import { For } from "solid-js";
import type { DemoFamily } from "../devices/demo";
import { m } from "../paraglide/messages";
import { useBluetooth } from "../provider/BluetoothProvider";
import { buildRoute } from "../routes";
import {
  RotateCcwClock as History,
  List as ListIcon,
  SlidersHorizontal,
} from "./icons";
import { Button } from "./ui/button";

const DEMOS: { family: DemoFamily; name: string }[] = [
  { family: "volcano", name: "Volcano" },
  { family: "ventyVeazy", name: "Venty" },
  { family: "crafty", name: "Crafty" },
];

/** What the connect screen offers without a device: demo and stored data */
export const WithoutDevice = () => {
  const { connectDemo } = useBluetooth();
  return (
    <section
      class="flex w-full flex-col gap-2"
      aria-labelledby="without-device"
    >
      <h2 id="without-device" class="text-center text-muted-foreground text-xs">
        {m.offline_title()}
      </h2>
      <fieldset class="flex items-center gap-2 rounded-2xl border bg-card py-2 pr-2 pl-4">
        <legend class="sr-only">{m.offline_demo()}</legend>
        <span class="flex-1 font-medium text-sm" aria-hidden="true">
          {m.offline_demo()}
        </span>
        <For each={DEMOS}>
          {(demo) => (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => connectDemo(demo.family)}
            >
              {demo.name}
            </Button>
          )}
        </For>
      </fieldset>
      <nav class="grid grid-cols-3 gap-2" aria-labelledby="without-device">
        <Button
          as="a"
          href={buildRoute.offlineWorkflows()}
          variant="ghost"
          size="sm"
        >
          <ListIcon />
          {m.workflow_title()}
        </Button>
        <Button
          as="a"
          href={buildRoute.offlineHistory()}
          variant="ghost"
          size="sm"
        >
          <History />
          {m.nav_history()}
        </Button>
        <Button
          as="a"
          href={buildRoute.offlineSettings()}
          variant="ghost"
          size="sm"
        >
          <SlidersHorizontal />
          {m.settings_title()}
        </Button>
      </nav>
    </section>
  );
};
