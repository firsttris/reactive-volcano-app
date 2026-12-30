---
description: >-
  Which browser you need, how to connect your Volcano Hybrid, Venty, Veazy or Crafty and how to install the app.
---

# Getting started

Open the [app](https://firsttris.github.io/reactive-volcano-app/) (or your [own instance](self-hosting.md)) in Chrome, switch your device on and tap **Connect Device**.

> [!IMPORTANT]
> This is an unofficial, independent project and not a product of Storz & Bickel GmbH. See the
> [legal notice](legal.md).

## What you need

- A **compatible device**: Volcano Hybrid, Venty, Veazy or Crafty / Crafty+
  ([feature table](https://github.com/firsttris/reactive-volcano-app/blob/main/README.md#which-device-can-do-what)).
  Older Volcano models without Bluetooth (Classic, Digit) cannot be controlled.
- A computer, phone or tablet with **Bluetooth Low Energy** (Bluetooth 4.0 or newer).
- A **browser with Web Bluetooth** from 2022 or newer: Chrome / Edge 99, Safari 15.4, iOS 15.4 for Bluefy.

## Browsers

| Platform | Browser | Status |
|---|---|---|
| Android 6+ | Chrome, Edge, Opera | ✅ works |
| Windows 10+ | Chrome, Edge, Opera | ✅ works |
| macOS | Chrome, Edge, Opera | ✅ works; allow Bluetooth for the browser in *System Settings → Privacy & Security → Bluetooth* |
| ChromeOS | Chrome | ✅ works |
| Linux | Chrome, Chromium | ⚙️ needs a flag, see [Linux](#linux) |
| iOS, iPadOS | Bluefy | ⚙️ see [iOS and iPadOS](#ios-and-ipados) |
| any | Firefox, Safari | ❌ no Web Bluetooth |

In a browser without Web Bluetooth, the connect screen says so. The current state of each browser is on
[MDN](https://developer.mozilla.org/docs/Web/API/Web_Bluetooth_API#browser_compatibility).

### Linux

1. Open `chrome://flags/#enable-web-bluetooth` (the connect screen has a button that copies the address).
2. Set **Web Bluetooth** to *Enabled* and restart Chrome.

![The Web Bluetooth flag in Chrome](web-bluetooth-api.png)

Also:

- BlueZ must run and the adapter must be on: `bluetoothctl show` prints `Powered: yes`.
- Use the **native** Chrome or Chromium package. Flatpak and Snap builds often cannot reach BlueZ.
- Device still missing? Also enable `chrome://flags/#enable-experimental-web-platform-features`.

### iOS and iPadOS

Safari, and every iOS browser built on it, has no Web Bluetooth. Use a browser with its own Bluetooth
bridge, for example [Bluefy](https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055), and open the
app URL there.

> [!NOTE]
> An app added to the home screen *from Safari* cannot use Bluetooth. Use Bluefy's own bookmark instead.

## Connecting

1. **Switch the device on.** A device still connected to another phone or app (for example the
   manufacturer's) is invisible: disconnect it there or turn off that phone's Bluetooth.
2. Open the app and tap **Connect Device**.
3. Pick your device in the browser's dialog. Only devices whose name starts with `STORZ&BICKEL`,
   `Storz&Bickel` or `S&B`, or that offer a known Bluetooth service, are listed.
4. The matching screen opens: desktop control with workflows, or portable control with boost and battery.

- Connecting always takes a tap. Where the browser remembers the permission, the screen offers your last
  device directly.
- **No device at hand?** The connect screen has a [demo](usage.md#without-a-device).
- **Disconnect** with the power button in the header. After a dropped connection the app tries to
  reconnect a few times, then tells you the connection was lost.

## Install as an app

Installed, the app has its own window and icon and starts without a network connection.

| Platform | How |
|---|---|
| Android (Chrome) | menu **⋮** → *Add to Home screen* / *Install app* |
| Windows, macOS, Linux, ChromeOS (Chrome, Edge) | install icon in the address bar, or menu → *Install Reactive Volcano App* |
| iOS (Bluefy) | Bluefy's bookmark / home screen function. **Not** from Safari, see [above](#ios-and-ipados) |

## Updates

Nothing to do: the app looks for a new version when you open it or bring it to the front, and every hour.
While a device is connected it asks first (*Reload*), since reloading ends the connection. Self-hosted
containers need a new image: [Self-hosting](self-hosting.md#updates).

## Language and theme

- **Language**: English or German, from your browser's preferences (English otherwise). Change it under
  *Settings → Language*.
- **Theme**: follows your system until you use the sun / moon button in the header.

Both choices are remembered in this browser.
