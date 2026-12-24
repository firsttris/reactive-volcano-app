import type { DeviceType } from "../utils/uuids";

/** The last connected device, to offer it again without the chooser */
export interface RememberedDevice {
  id: string;
  name: string;
  type: DeviceType;
}

const LAST_DEVICE_KEY = "lastBluetoothDevice";

export const readRememberedDevice = (): RememberedDevice | undefined => {
  try {
    const stored = localStorage.getItem(LAST_DEVICE_KEY);
    return stored ? JSON.parse(stored) : undefined;
  } catch {
    return undefined;
  }
};

export const storeRememberedDevice = (device: RememberedDevice) => {
  try {
    localStorage.setItem(LAST_DEVICE_KEY, JSON.stringify(device));
  } catch {
    // Without storage the chooser is simply shown every time
  }
};
