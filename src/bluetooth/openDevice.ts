import type PQueue from "p-queue";
import { type CraftyDriver, connectCrafty } from "../devices/crafty/driver";
import {
  connectVentyVeazy,
  type VentyVeazyDriver,
} from "../devices/ventyVeazy/driver";
import { connectVolcano, type VolcanoDriver } from "../devices/volcano/driver";
import { DeviceType } from "../utils/uuids";

export type DeviceInfo = {
  type: DeviceType;
  name: string;
  serialNumber?: string;
  firmwareVersion?: string;
};

/** The driver of the connected device, tagged with its family */
export type ActiveDriver =
  | { family: "volcano"; driver: VolcanoDriver }
  | { family: "ventyVeazy"; driver: VentyVeazyDriver }
  | { family: "crafty"; driver: CraftyDriver };

/** Sets up the driver that fits the device type */
export const openDevice = async (
  server: BluetoothRemoteGATTServer,
  type: DeviceType,
  name: string,
  queue: PQueue
): Promise<{ active: ActiveDriver; info: DeviceInfo }> => {
  switch (type) {
    case DeviceType.VOLCANO: {
      const driver = await connectVolcano(server, queue);
      return {
        active: { family: "volcano", driver },
        info: {
          type,
          name,
          serialNumber: driver.info.serialNumber,
          firmwareVersion: driver.info.firmwareVersion,
        },
      };
    }
    case DeviceType.VENTY:
    case DeviceType.VEAZY: {
      const model = type === DeviceType.VEAZY ? "VEAZY" : "VENTY";
      const driver = await connectVentyVeazy(server, model, queue);
      return {
        active: { family: "ventyVeazy", driver },
        // Serial number is part of the name: "S&B VY123456"
        info: { type, name, serialNumber: name.split(" ")[1] },
      };
    }
    default: {
      const driver = await connectCrafty(server, queue);
      return {
        active: { family: "crafty", driver },
        info: {
          type,
          name,
          serialNumber: driver.serialNumber || undefined,
          firmwareVersion: driver.firmwareVersion,
        },
      };
    }
  }
};
