import { DeviceType, ServiceUUIDs } from "../utils/uuids";

const isIOS = () =>
  navigator.userAgent.includes("iPhone") ||
  navigator.userAgent.includes("iPad") ||
  navigator.userAgent.includes("WebBLE/1");

/** The device family, by the name the device advertises */
export const detectDeviceType = (deviceName: string): DeviceType => {
  if (deviceName.includes("S&B VOLCANO")) return DeviceType.VOLCANO;
  if (deviceName.includes("S&B VY")) return DeviceType.VENTY;
  if (deviceName.includes("S&B VZ")) return DeviceType.VEAZY;
  return DeviceType.CRAFTY;
};

const getDeviceFilters = (): BluetoothLEScanFilter[] => {
  const nameFilters = [
    { namePrefix: "STORZ&BICKEL" },
    { namePrefix: "Storz&Bickel" },
    { namePrefix: "S&B" },
  ];
  // On iOS, only namePrefix filters are supported
  if (isIOS()) return nameFilters;
  return [
    ...nameFilters,
    {
      services: [
        ServiceUUIDs.Crafty1,
        ServiceUUIDs.Crafty2,
        ServiceUUIDs.Crafty3,
      ],
    },
    { services: [ServiceUUIDs.DeviceState, ServiceUUIDs.DeviceControl] },
    { services: [ServiceUUIDs.Primary] },
  ];
};

/** Opens the browser's device chooser; needs a click */
export const requestDevice = () =>
  navigator.bluetooth.requestDevice({
    filters: getDeviceFilters(),
    acceptAllDevices: false,
    optionalServices: ["generic_access", ServiceUUIDs.GenericAccess],
  });

/** Whether the user simply closed the chooser, which is not an error */
export const isChooserCancelled = (error: unknown) =>
  error instanceof DOMException &&
  error.name === "NotFoundError" &&
  /cancel/i.test(error.message);
