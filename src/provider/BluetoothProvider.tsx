import type { JSX } from "@solidjs/web";
import { createContext, useContext } from "solid-js";
import { createBluetoothConnection } from "../bluetooth/connection";

const BluetoothContext =
  createContext<ReturnType<typeof createBluetoothConnection>>();

/** Makes the Bluetooth connection available to the whole app */
export const BluetoothProvider = (props: { children: JSX.Element }) => {
  const connection = createBluetoothConnection();
  return (
    <BluetoothContext value={connection}>{props.children}</BluetoothContext>
  );
};

export const useBluetooth = () => {
  const context = useContext(BluetoothContext);
  if (context === undefined) {
    throw new Error("useBluetooth must be used within a BluetoothProvider");
  }
  return context;
};
