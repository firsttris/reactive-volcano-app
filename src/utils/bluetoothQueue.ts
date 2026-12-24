import PQueue, { TimeoutError } from "p-queue";

/** A GATT operation that takes longer will not finish anymore */
export const GATT_TIMEOUT_MS = 10_000;

type StallListener = () => void;

/**
 * Queue that runs one GATT operation at a time. An operation that hangs
 * fails after a while instead of blocking everything behind it, such as
 * switching the heater off. The browser may still consider it in flight, so
 * `onStall` tells the connection to start over.
 */
export const createBluetoothQueue = (timeoutMs = GATT_TIMEOUT_MS) => {
  const queue = new PQueue({ concurrency: 1, timeout: timeoutMs });
  const listeners = new Set<StallListener>();
  queue.addEventListener("error", ({ detail }) => {
    if (!(detail instanceof TimeoutError)) return;
    for (const listener of listeners) listener();
  });
  return {
    queue,
    onStall(listener: StallListener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};

/**
 * Global Bluetooth queue to ensure all Bluetooth operations are serialized.
 * This prevents race conditions and ensures only one Bluetooth operation
 * happens at a time across the entire application.
 */
export const { queue: bluetoothQueue, onStall: onBluetoothStall } =
  createBluetoothQueue();
