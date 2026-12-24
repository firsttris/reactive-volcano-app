import type { ActiveDriver, DeviceInfo } from "../../bluetooth/openDevice";
import { DeviceType } from "../../utils/uuids";
import { createDemoCrafty } from "./crafty";
import { createDemoVenty } from "./ventyVeazy";
import { createDemoVolcano } from "./volcano";

export type DemoFamily = ActiveDriver["family"];

/** A simulated device to try the app without Bluetooth */
export const openDemo = (
  family: DemoFamily
): { active: ActiveDriver; info: DeviceInfo } => {
  switch (family) {
    case "volcano":
      return {
        active: { family, driver: createDemoVolcano() },
        info: { type: DeviceType.VOLCANO, name: "Demo" },
      };
    case "ventyVeazy":
      return {
        active: { family, driver: createDemoVenty() },
        info: { type: DeviceType.VENTY, name: "Demo" },
      };
    case "crafty":
      return {
        active: { family, driver: createDemoCrafty() },
        info: { type: DeviceType.CRAFTY, name: "Demo" },
      };
  }
};
