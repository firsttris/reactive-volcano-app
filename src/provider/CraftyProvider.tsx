import type { JSX } from "@solidjs/web";
import { createContext, Show, useContext } from "solid-js";
import type { CraftyDriver } from "../devices/crafty/driver";
import { type CraftyStore, createCraftyStore } from "../devices/crafty/store";
import { useCommandFailure } from "../hooks/useCommandFailure";
import { useBluetooth } from "./BluetoothProvider";

const CraftyContext = createContext<CraftyStore>();

const CraftyStoreProvider = (props: {
  driver: CraftyDriver;
  children: JSX.Element;
}) => {
  // Read once on purpose: one store per driver instance
  const { reportStartFailure } = useBluetooth();
  const store = createCraftyStore(props.driver, {
    onStartFailed: (error) => reportStartFailure(props.driver, error),
    onCommandFailed: useCommandFailure(),
  });
  return <CraftyContext value={store}>{props.children}</CraftyContext>;
};

/** Renders its children only while a Crafty is connected */
export const CraftyProvider = (props: { children: JSX.Element }) => {
  const { craftyDriver } = useBluetooth();
  return (
    <Show when={craftyDriver()} keyed>
      {(driver) => (
        <CraftyStoreProvider driver={driver}>
          {props.children}
        </CraftyStoreProvider>
      )}
    </Show>
  );
};

export const useCrafty = () => {
  const context = useContext(CraftyContext);
  if (!context) {
    throw new Error("useCrafty must be used within a CraftyProvider");
  }
  return context;
};
