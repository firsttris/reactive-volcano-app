---
description: >-
  Every screen of the app: temperature, heater and pump, boost, settings and self-diagnosis for each device.
---

# Usage

Find your device: [Volcano Hybrid](#desktop-volcano-hybrid), [Venty / Veazy](#portable-venty-and-veazy)
or [Crafty](#portable-crafty-and-crafty). What all share comes first. The app is unofficial, see the
[legal notice](legal.md).

## Common to all devices

- **Navigation** at the bottom: *Control*, *History*, *Settings*, plus *Workflows* on the desktop.
- **Header**: connection state; on the right the battery (portables), light / dark switch and disconnect
  button. It asks first. While heater, pump or a workflow run it offers *Switch off and disconnect*,
  because a device that is only disconnected keeps running until it switches itself off.
- **Presets**: four temperatures below the target (170°, 185°, 195°, 210° at first). To change one, set
  the target, tap the pencil (*Change presets*), then the preset. Each device family has its own, stored in
  this browser.
- **Units**: °C or °F as set on the device; change it under *Settings → Temperature unit* (the device
  switches too). − / + step one degree of that unit. Devices store boost offsets in whole °C, so in °F
  they may move by 1° or 2°.
- **Screen stays on** ([wake lock](https://developer.mozilla.org/docs/Web/API/Screen_Wake_Lock_API)) while the heater is on or a workflow runs.
- **Failed changes**: if the device does not take a change, the app says so and reads the real state back.

### Temperature gauge

The large number is the *current* temperature. The arc runs from 40 °C to the device's maximum, the white
marker is the target.

| Chip | Meaning |
|---|---|
| *Heater off* | the heater is off |
| *Heating up* | below the target; with the remaining time once the heating rate is known |
| *Cooling down* | more than 2° above the target |
| *Temperature reached* | within ±2° of the target |

The **Venty and Veazy** report no current temperature: the gauge shows the *target* (with boost), the chip
is *Heater off*, *Heating up* or *Temperature reached* without a remaining time, and there is no
temperature curve.

## Without a device

The connect screen offers these without Bluetooth, in any browser:

- **Demo**: a simulated Volcano, Venty or Crafty. It heats faster than a real one, says *Demo, no real
  device* and records no sessions. Workflows and presets you change there are your real ones.
- **Workflows** and **History**: view and edit; starting a workflow needs a device.
- **Settings**: the [app settings](#app-settings-and-backup).

## App settings and backup

At the end of *Settings* on every device, and under *Settings* on the connect screen:

| Setting | What it does |
|---|---|
| Language | English or German; at first the browser's language |
| Effects | glow and animations: off, subtle or strong |
| Notify when ready | notification when the target is reached while the app is in the background |
| Play sound | short chime when the target is reached |
| Save a backup | workflows, history and presets in one JSON file on your device |
| Restore a backup | reads such a file after you confirm. Workflows and presets are **replaced**, sessions are added |

## Desktop: Volcano Hybrid

![Desktop control](screenshot-volcano.png)

### Control

- **Target temperature**: − / + in 1° steps (hold to repeat) or a preset, 40–230 °C.
- **Heater** and **Pump**: on or off.

### Workflows

Sessions that run themselves: heat, hold, pump, next step. A bar at the bottom of every screen shows the
current step. See **[Workflows](workflows.md)**.

### Settings

![Desktop settings](screenshot-volcano-settings.png)

| Setting | What it does |
|---|---|
| Automatic shutdown time | minutes until the device switches itself off after the last use |
| Device brightness | display, 0–100 % |
| Vibration | e.g. when the target is reached |
| Standby light | temperature on the display while cooling down |
| Temperature unit | °C or °F, on the device and in the app |
| Device runtime | total heating time |
| Serial number, firmware | as reported by the device |
| Start analysis | [self-diagnosis](#self-diagnosis) |

## Portable: Venty and Veazy

![Portable control](screenshot-venty.png)

### Control

- **Heater mode**: *Off*, *Normal*, *Boost* or *Superboost*. *Effective* is the temperature the device
  heads for: base temperature plus the offset of the mode.
- **Base temperature**: − / + in 1° steps, 40–210 °C.
- **Boost offset / Superboost offset**: degrees added on top of the base temperature.
- A **Veazy** switched off with *Find my device* active shows only a button that makes it beep, and how to
  switch it on.

### Settings

![Portable settings](screenshot-venty-settings.png)

| Setting | What it does |
|---|---|
| LED brightness | 1–9 |
| Vibration | haptic feedback |
| Temperature unit | °C or °F |
| Permanent Bluetooth *(Veazy)* | Bluetooth stays on while the device is off; drains the battery faster |
| Boost & superboost visualization | LED animation while boosting |
| Permanent boost | no 90-second timeout of boost and superboost |
| Charge current optimization (eco) | charges slower, easier on the battery |
| Charge voltage limit (eco) | charges to a lower voltage: longer battery life, less capacity per charge |
| Device info | serial number, runtime, battery charging time, firmware, bootloader |
| Locate device *(Veazy)* | beep and blink |
| Start analysis | [self-diagnosis](#self-diagnosis) |
| Factory reset | resets the device settings after you confirm |

## Portable: Crafty and Crafty+

![Crafty control](screenshot-crafty.png)

### Control

- **Target temperature**: − / + in 1° steps, 40–210 °C.
- **Heater**: on or off.
- **Boost offset**: degrees added when you use boost on the device.
- **Find my device** *(Crafty+)*: beeps and blinks for 30 seconds.
- Once the target is reached, a countdown shows when the device switches itself off.

### Settings

![Crafty settings](screenshot-crafty-settings.png)

| Setting | What it does |
|---|---|
| Device brightness | LED brightness |
| Automatic shutdown time | time until the device switches itself off |
| Vibration | haptic feedback |
| Permanent Bluetooth | keeps Bluetooth on; drains the battery faster |
| Charge indicator lamp | charging state on the LED |
| Device info | battery, runtime, serial number, firmware, Bluetooth firmware |
| Start analysis | [self-diagnosis](#self-diagnosis) |
| Factory reset | after you confirm |

> [!NOTE]
> A Crafty with firmware older than 2.51 lacks most Bluetooth values. The app says so and offers what it
> can: target and current temperature, boost, brightness and battery, but no heater switch.

## Self-diagnosis

*Settings → Start analysis* reads the device's status and gives plain advice, for example *Please let the
device cool down* or *Please charge the device*. Unusual but fine settings (eco charging, permanent
Bluetooth, low brightness) are listed as hints.

On a real error the app shows an **error report** with the serial number and raw values for the
manufacturer's support. The app never sends it; pass it on yourself. The analysis is an aid, not a repair
tool or an official diagnosis.

## How values are written

Numbers (temperature, offsets, brightness, shutdown time) change on screen at once and reach the device
shortly after your last tap; switches are written immediately. Commands run one after another. One that
hangs is given up after 10 seconds and the app reconnects. Details:
[Architecture](architecture.md#writing-values).
