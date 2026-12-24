import type { JSX } from "@solidjs/web";
import { Match, Show, Switch } from "solid-js";
import type { DeviceInfo } from "../bluetooth/openDevice";
import { m } from "../paraglide/messages";
import { useBluetooth } from "../provider/BluetoothProvider";
import { useDarkMode } from "../provider/DarkModeProvider";
import { useToast } from "../provider/ToastProvider";
import { ConnectionState, DeviceType } from "../utils/uuids";
import {
  Bluetooth,
  BluetoothOff,
  LoaderCircle,
  Moon,
  Power,
  Sun,
} from "./icons";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./ui/alert-dialog";
import { Button } from "./ui/button";

const DEVICE_TYPE_LABELS: Partial<Record<DeviceType, string>> = {
  [DeviceType.VOLCANO]: "Volcano Hybrid",
  [DeviceType.VENTY]: "Venty",
  [DeviceType.VEAZY]: "Veazy",
  [DeviceType.CRAFTY]: "Crafty",
};

/** Friendly device name, e.g. "Volcano Hybrid" instead of "S&B VOLCANO H" */
export const deviceLabel = (device: Pick<DeviceInfo, "type" | "name">) =>
  DEVICE_TYPE_LABELS[device.type] ?? device.name;

export const ThemeToggle = () => {
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  return (
    <Button
      variant="outline"
      size="icon"
      class="text-muted-foreground"
      aria-label={m.settings_darkMode()}
      aria-pressed={isDarkMode() ? "true" : "false"}
      onClick={() => toggleDarkMode(!isDarkMode())}
    >
      <Show when={isDarkMode()} fallback={<Moon />}>
        <Sun />
      </Show>
    </Button>
  );
};

/** What still runs on the device, and how to switch it off */
export interface RunningDevice {
  isRunning: boolean;
  switchOff: () => Promise<void>;
}

const DisconnectButton = (props: { device?: RunningDevice }) => {
  const { disconnect } = useBluetooth();
  const showToast = useToast();

  const switchOffAndDisconnect = async () => {
    try {
      await props.device?.switchOff();
    } catch (error) {
      // Stay connected, so it can be tried again
      console.error("Switching off failed:", error);
      showToast({ message: m.device_switchOffFailed() });
      return;
    }
    await disconnect();
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger
        as={Button}
        variant="outline"
        size="icon"
        class="text-muted-foreground"
        aria-label={m.connection_disconnect()}
      >
        <Power />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {m.connection_confirmDisconnect()}
          </AlertDialogTitle>
          <Show when={props.device?.isRunning}>
            <AlertDialogDescription>
              {m.connection_stillRunning()}
            </AlertDialogDescription>
          </Show>
        </AlertDialogHeader>
        <Show
          when={props.device?.isRunning}
          fallback={
            <AlertDialogFooter>
              <AlertDialogClose variant="outline">
                {m.common_cancel()}
              </AlertDialogClose>
              <AlertDialogClose
                variant="destructive"
                onClick={() => disconnect()}
              >
                <Power />
                {m.connection_disconnect()}
              </AlertDialogClose>
            </AlertDialogFooter>
          }
        >
          <div class="flex flex-col gap-2">
            <AlertDialogClose
              variant="destructive"
              onClick={switchOffAndDisconnect}
            >
              <Power />
              {m.connection_switchOffAndDisconnect()}
            </AlertDialogClose>
            <AlertDialogClose variant="outline" onClick={() => disconnect()}>
              {m.connection_onlyDisconnect()}
            </AlertDialogClose>
            <AlertDialogClose variant="ghost">
              {m.common_cancel()}
            </AlertDialogClose>
          </div>
        </Show>
      </AlertDialogContent>
    </AlertDialog>
  );
};

interface AppHeaderProps {
  /** Device specific status next to the buttons, e.g. the battery level */
  trailing?: JSX.Element;
  /** Asked about before disconnecting */
  device?: RunningDevice;
}

/** Device name, connection status, theme toggle and disconnect */
export const AppHeader = (props: AppHeaderProps) => {
  const { connectionState, deviceInfo, isDemo } = useBluetooth();

  const isConnected = () => connectionState() === ConnectionState.CONNECTED;
  const isConnecting = () => connectionState() === ConnectionState.CONNECTING;
  const deviceName = () => deviceLabel(deviceInfo());

  return (
    <header class="flex items-center gap-3 pt-[max(1.125rem,env(safe-area-inset-top))] pb-3">
      <div class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-text max-[359px]:hidden [&_svg]:size-5">
        <Switch fallback={<BluetoothOff class="text-muted-foreground" />}>
          <Match when={isConnecting()}>
            <LoaderCircle class="animate-spin" />
          </Match>
          <Match when={isConnected()}>
            <Bluetooth />
          </Match>
        </Switch>
      </div>
      <div class="flex min-w-0 flex-1 flex-col gap-0.5">
        <div class="truncate font-semibold text-base tracking-tight">
          <Show when={isConnected()} fallback={m.connection_notConnected()}>
            {deviceName()}
          </Show>
        </div>
        <div class="flex items-center gap-1.5 text-muted-foreground text-xs">
          <Switch>
            <Match when={isConnecting()}>{m.connection_connecting()}</Match>
            <Match when={isConnected()}>
              <span class="size-1.5 shrink-0 rounded-full bg-success" />
              <span class="truncate">
                {isDemo() ? m.connection_demo() : m.connection_connected()}
              </span>
            </Match>
          </Switch>
        </div>
      </div>
      {props.trailing}
      <ThemeToggle />
      <Show when={isConnected()}>
        <DisconnectButton device={props.device} />
      </Show>
    </header>
  );
};
