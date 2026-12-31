---
description: >-
  What to do when Web Bluetooth is missing, the device is not found or the connection drops, and common questions.
---

# Troubleshooting & FAQ

Look for your symptom. Most often the device is simply still connected to another phone or app.

## The connect button says Web Bluetooth is not available

| Cause | Fix |
|---|---|
| Firefox or Safari | use Chrome, Edge or Opera ([Browsers](getting-started.md#browsers)) |
| Linux | enable `chrome://flags/#enable-web-bluetooth` and restart Chrome ([Linux](getting-started.md#linux)) |
| iPhone / iPad | use [Bluefy](https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055) ([iOS](getting-started.md#ios-and-ipados)) |
| Self-hosted over plain `http://` from another device | serve it over HTTPS ([Self-hosting](self-hosting.md#https-with-a-reverse-proxy)) |
| Managed / work device | check `chrome://policy` for `DefaultWebBluetoothGuardSetting` |

## My device does not show up

These devices accept one Bluetooth connection at a time and stop advertising while connected. Close the
manufacturer's app, switch off Bluetooth on that phone, or restart the device.

Also check the battery (portables), the distance (a few metres indoors) and, on Android, the browser's
Location / Nearby devices permission.

### Find out where it fails

1. **Adapter**: `chrome://bluetooth-internals` → **Adapter**. *Present* and *Powered* need a green check
   (a red cross at *Discoverable* / *Discovering* is normal).
   - Missing on Linux: check `bluetoothctl show` (`Powered: yes`) and use the native Chrome package, not
     Flatpak or Snap.
   - macOS: allow your browser under *System Settings → Privacy & Security → Bluetooth*.
2. **Scan**: switch the device on, open **Devices**, click **Start Scan**.
   - It shows up: the browser is the problem. Use a supported one; on Linux also enable
     `chrome://flags/#enable-experimental-web-platform-features` and restart.
   - It does not: it is not advertising, most likely connected elsewhere. Disconnect it there and restart
     the device.
3. Linux command line: `bluetoothctl scan le` should list a name starting with `STORZ&BICKEL` or `S&B`.

## Connection fails or drops

| Symptom | Fix |
|---|---|
| *Connection failed* right after choosing the device | another phone grabbed it, or the system has a stale pairing: remove the device from the system's Bluetooth settings (the app needs no pairing) and retry |
| *Connection lost* during use | out of range, switched off, auto-shutdown or a suspended browser: reconnect |
| Works once, then not again | close other tabs with the app; only one page can hold the connection |
| Blank or unstyled page | browser too old, see [Browsers](getting-started.md#browsers) |
| `GATT operation failed` in the console | device busy or asleep: reconnect, or restart the device |
| Windows: device found, connection hangs | update the Bluetooth driver |
| *Connect \<device\>* shows *not reachable*, *Search for device* finds it | wait for *In range* on the button, or use *Search for device*. Linux: see below |

### Linux (Chrome, Brave, Edge)

To connect your last device without the chooser, enable in `chrome://flags` (Brave: `brave://flags`):

- **Use the new permissions backend for Web Bluetooth** (`#enable-web-bluetooth-new-permissions-backend`)
- **Experimental Web Platform features** (`#enable-experimental-web-platform-features`)

Then *Connect \<device\>* appears. Linux cannot tell whether the device is nearby: the app tries a direct
connect for a few seconds and otherwise opens the device chooser. After a dropped connection it retries
three times.

## Values look wrong or do not update

- **Temperature jumps back after + / −**: the device rejected the value, for example outside its range.
- **Wrong unit**: the app shows what the device is set to; change it under *Settings*.
- **Crafty shows only a few settings**: firmware older than 2.51
  ([details](usage.md#portable-crafty-and-crafty)).
- **Portable battery stays at 0 %**: reconnect.

## Workflows

- **Stops or takes longer when the phone locks**: the workflow runs in the browser; keep the app in front.
- **Paused after a reconnect**: tap *Resume* to repeat the step
  ([Workflows](workflows.md#running-pausing-stopping)).
- **Gone**: they live in this browser's storage; keep a [backup](usage.md#app-settings-and-backup).
- **Import says *Invalid workflow file***: see the [file format](workflows.md#file-format).

## Reporting a problem

Open an [issue](https://github.com/firsttris/reactive-volcano-app/issues) with:

- device model and firmware version (*Settings → Device info*),
- browser and version, operating system,
- what you did, expected and saw,
- the browser console (F12 → *Console*; on Android:
  [remote debugging](development.md#debugging-on-android)).

Serial numbers are not needed for most reports; leave them out if you like.

## FAQ

**Is this the official app?**
No, an independent open-source project with no connection to the manufacturer
([legal notice](legal.md)).

**Does it work without internet?**
Yes, after the first visit.

**Does it collect data?**
No: no server, analytics or tracking ([Privacy & security](privacy-security.md)).

**Can it update the device firmware?**
No. Use the manufacturer's tools.

**Will it affect my warranty?**
It uses the device's Bluetooth interface for the settings its own buttons offer. How the manufacturer
treats third-party apps is up to them; ask if it matters. The app has no warranty of its own
([legal notice](legal.md)).

**Can I control two devices at once?**
Not in one tab. A second tab can connect a second device, but this is untested.

**Which other devices are supported?**
Only those in the
[feature table](https://github.com/firsttris/reactive-volcano-app/blob/main/README.md#which-device-can-do-what).
Models without Bluetooth cannot be supported; others need their Bluetooth protocol
([Development](development.md#adding-a-device)).
