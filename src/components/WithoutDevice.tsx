import { m } from "../paraglide/messages";
import { useBluetooth } from "../provider/BluetoothProvider";
import { buildRoute } from "../routes";
import {
  RotateCcwClock as History,
  List as ListIcon,
  Play,
  SlidersHorizontal,
} from "./icons";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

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
      <DropdownMenu>
        <DropdownMenuTrigger as={Button} variant="outline" class="w-full">
          <Play />
          {m.offline_tryDemo()}
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={() => connectDemo("volcano")}>
            Volcano Hybrid
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => connectDemo("ventyVeazy")}>
            Venty
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => connectDemo("crafty")}>
            Crafty+
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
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
