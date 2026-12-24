import { createRoot, flush } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bluetoothQueue, GATT_TIMEOUT_MS } from "../utils/bluetoothQueue";
import { ConnectionState, DeviceType } from "../utils/uuids";
import { createBluetoothConnection } from "./connection";

const opened = vi.hoisted(() => ({
  drivers: [] as { dispose: ReturnType<typeof vi.fn> }[],
}));

vi.mock("./openDevice", () => ({
  openDevice: async (_server: unknown, type: string, name: string) => {
    const driver = { dispose: vi.fn(async () => {}) };
    opened.drivers.push(driver);
    return { active: { family: "volcano", driver }, info: { type, name } };
  },
}));

class FakeDevice extends EventTarget {
  id = "volcano-1";
  name = "S&B VOLCANO H";
  refuse = false;
  gatt = {
    connected: false,
    connect: async () => {
      if (this.refuse) throw new Error("Out of range");
      this.gatt.connected = true;
      return this.gatt;
    },
    disconnect: () => {
      if (!this.gatt.connected) return;
      this.gatt.connected = false;
      this.dispatchEvent(new Event("gattserverdisconnected"));
    },
  };
}

describe("createBluetoothConnection", () => {
  let device: FakeDevice;
  let requestDevice: ReturnType<typeof vi.fn>;
  let connection: ReturnType<typeof createBluetoothConnection>;
  let dispose: () => void;

  beforeEach(() => {
    vi.useFakeTimers();
    opened.drivers = [];
    device = new FakeDevice();
    requestDevice = vi.fn(async () => device);
    Object.defineProperty(navigator, "bluetooth", {
      configurable: true,
      value: { requestDevice },
    });
    dispose = createRoot((dispose) => {
      connection = createBluetoothConnection();
      return dispose;
    });
  });

  afterEach(() => {
    dispose();
    vi.useRealTimers();
    Reflect.deleteProperty(navigator, "bluetooth");
  });

  const connect = async () => {
    await connection.connect();
    flush();
  };

  it("connects the chosen device", async () => {
    await connect();
    expect(connection.connectionState()).toBe(ConnectionState.CONNECTED);
    expect(connection.deviceInfo().type).toBe(DeviceType.VOLCANO);
    expect(connection.volcanoDriver()).toBe(opened.drivers[0]);
    expect(connection.craftyDriver()).toBeUndefined();
  });

  it("shows no error when the chooser is closed", async () => {
    requestDevice.mockRejectedValue(
      new DOMException("User cancelled the chooser", "NotFoundError")
    );
    await connect();
    expect(connection.connectionState()).toBe(
      ConnectionState.CONNECTION_FAILED
    );
    expect(connection.connectionError()).toBeUndefined();
  });

  it("reconnects after the link was lost", async () => {
    await connect();
    device.gatt.disconnect();
    flush();
    expect(connection.connectionState()).toBe(ConnectionState.RECONNECTING);
    expect(opened.drivers[0].dispose).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(2_500);
    flush();
    expect(connection.connectionState()).toBe(ConnectionState.CONNECTED);
    expect(connection.volcanoDriver()).toBe(opened.drivers[1]);
  });

  it("gives up when the device does not come back", async () => {
    await connect();
    device.refuse = true;
    device.gatt.disconnect();
    await vi.advanceTimersByTimeAsync(60_000);
    flush();
    expect(connection.connectionState()).toBe(ConnectionState.NOT_CONNECTED);
    expect(connection.connectionError()).toEqual({ kind: "lost" });
  });

  it("does not reconnect after a deliberate disconnect", async () => {
    await connect();
    await connection.disconnect();
    await vi.advanceTimersByTimeAsync(60_000);
    flush();
    expect(connection.connectionState()).toBe(ConnectionState.NOT_CONNECTED);
    expect(connection.connectionError()).toBeUndefined();
    expect(device.gatt.connected).toBe(false);
  });

  it("starts over when a Bluetooth operation hangs", async () => {
    await connect();
    const hanging = expect(
      bluetoothQueue.add(() => new Promise<void>(() => {}))
    ).rejects.toThrow();
    await vi.advanceTimersByTimeAsync(GATT_TIMEOUT_MS);
    await hanging;
    flush();
    expect(connection.connectionState()).toBe(ConnectionState.RECONNECTING);

    await vi.advanceTimersByTimeAsync(2_500);
    flush();
    expect(connection.connectionState()).toBe(ConnectionState.CONNECTED);
  });
});
