import { type RouteSectionProps, useNavigate } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { type Component, createEffect, Show } from "solid-js";
import { BatteryChip } from "../components/BatteryChip";
import { ShutdownTime } from "../components/crafty/ShutdownTime";
import { Temperature } from "../components/crafty/Temperature";
import { DeviceShell } from "../components/DeviceShell";
import {
  ChevronRight,
  RotateCcwClock as History,
  MapPin,
  SlidersHorizontal,
  Thermometer,
} from "../components/icons";
import { m } from "../paraglide/messages";
import { useBluetooth } from "../provider/BluetoothProvider";
import { CraftyProvider, useCrafty } from "../provider/CraftyProvider";
import { LiveSessionProvider } from "../provider/LiveSessionProvider";
import { buildRoute } from "../routes";
import { ConnectionState } from "../utils/uuids";

export const CraftyView: Component = () => {
  const { actions, derived, isCraftyPlus } = useCrafty();

  return (
    <>
      <h1 class="sr-only">{m.nav_control()}</h1>
      <ShutdownTime />
      <Temperature />
      {/* Find My Device - only Crafty+ */}
      <Show when={isCraftyPlus}>
        <button
          type="button"
          disabled={derived.isFindMyActive()}
          onClick={actions.findMyDevice}
          class="flex items-center gap-3 rounded-2xl border bg-card px-4 py-3.5 text-left transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 disabled:opacity-60"
        >
          <MapPin class="size-[18px] text-muted-foreground" />
          <span class="flex flex-1 flex-col gap-0.5">
            <span class="font-medium text-sm">{m.settings_findMyDevice()}</span>
            <Show when={derived.isFindMyActive()}>
              <span class="text-primary-text text-xs">
                {m.settings_findMyDeviceRunning()}
              </span>
            </Show>
          </span>
          <ChevronRight class="size-4 text-muted-foreground" />
        </button>
      </Show>
    </>
  );
};

const CraftyBattery = () => {
  const { state } = useCrafty();
  return <BatteryChip level={state.loaded ? state.batteryLevel : undefined} />;
};

const CraftyLiveSession = (props: { children: JSX.Element }) => {
  const { state, derived } = useCrafty();
  return (
    <LiveSessionProvider
      reading={() => ({
        current: state.currentTemp,
        target: state.targetTemp,
        heating: derived.isHeaterActive(),
        reached: derived.isHeaterActive() && derived.isSetpointReached(),
        ready: state.loaded,
      })}
    >
      {props.children}
    </LiveSessionProvider>
  );
};

const CraftyFrame = (props: { children: JSX.Element }) => {
  const { actions, derived } = useCrafty();
  return (
    <DeviceShell
      device={{
        isRunning: derived.isHeaterActive(),
        switchOff: () => actions.setHeater(false),
      }}
      headerTrailing={<CraftyBattery />}
      tabs={[
        {
          href: buildRoute.craftyRoot(),
          label: m.nav_control(),
          icon: Thermometer,
        },
        {
          href: buildRoute.craftyHistory(),
          label: m.nav_history(),
          icon: History,
        },
        {
          href: buildRoute.craftySettings(),
          label: m.settings_title(),
          icon: SlidersHorizontal,
        },
      ]}
    >
      {props.children}
    </DeviceShell>
  );
};

/** Wrapper for all Crafty routes: device store, header and tabs */
export const CraftyShell = (props: RouteSectionProps) => {
  const navigate = useNavigate();
  const { connectionState } = useBluetooth();

  // Redirect to connect page if not connected (the provider renders nothing
  // without a connected device, so this must live outside of it)
  createEffect(connectionState, (state) => {
    if (
      state === ConnectionState.NOT_CONNECTED ||
      state === ConnectionState.RECONNECTING ||
      state === ConnectionState.CONNECTION_FAILED
    ) {
      navigate(buildRoute.root());
    }
  });

  return (
    <CraftyProvider>
      <CraftyLiveSession>
        <CraftyFrame>{props.children}</CraftyFrame>
      </CraftyLiveSession>
    </CraftyProvider>
  );
};
