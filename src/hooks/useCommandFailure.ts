import { m } from "../paraglide/messages";
import { useBluetooth } from "../provider/BluetoothProvider";
import { useToast } from "../provider/ToastProvider";
import { ConnectionState } from "../utils/uuids";

/** Tells the user that the device did not take over a change */
export const useCommandFailure = () => {
  const { connectionState } = useBluetooth();
  const showToast = useToast();
  return () => {
    // A lost connection has its own screen
    if (connectionState() !== ConnectionState.CONNECTED) return;
    showToast({ message: m.device_commandFailed() });
  };
};
