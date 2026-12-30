---
description: >-
  Every screen of the app: temperature, heater and pump, boost, settings and self-diagnosis for each device.
---

# Usage

What every screen does, per device family. Device names are used only to describe compatibility; this
is an unofficial app, see the [legal notice](legal.md).

## Contents

- [Common to all devices](#common-to-all-devices)
- [Without a device](#without-a-device)
- [App settings and backup](#app-settings-and-backup)
- [Desktop: Volcano Hybrid](#desktop-volcano-hybrid)
- [Portable: Venty and Veazy](#portable-venty-and-veazy)
- [Portable: Crafty and Crafty+](#portable-crafty-and-crafty)
- [Self-diagnosis](#self-diagnosis)
- [How values are written](#how-values-are-written)

## Common to all devices

**Header.** Device name and connection state on the left. On the right: the battery level (portables),
the light / dark switch and the disconnect button, which asks before it disconnects. While the heater,
the pump or a workflow is running it offers *Switch off and disconnect*, because a device that is only
disconnected keeps running until it switches itself off.

**Temperature gauge.** The large number is the *current* temperature reported by the device. The arc
fills from 40 °C to the device's maximum, the white marker sits at the target. Below it a status chip
says what is happening:

| Chip | Meaning |
|---|---|
| *Heater off* | the heater is switched off |
| *Heating up* | heater on, current temperature below the target; with an estimate of the remaining time once the rate is known |
| *Cooling down* | heater on, current temperature more than 2° above the target |
| *Temperature reached* | within ±2° of the target |

The Venty and Veazy do not report their current temperature. For them the gauge shows the *target*
(including boost), and the chip relies on the heater mode and the device's own "temperature reached"
signal: *Heater off*, *Heating up* or *Temperature reached*, without a remaining time. The live
temperature curve is only shown for the Volcano and the Crafty.

**Screen stays on.** While the heater is on or a workflow runs, the app holds a
[screen wake lock](https://developer.mozilla.org/docs/Web/API/Screen_Wake_Lock_API) so your phone does
not lock in the middle of a session. It is released as soon as the heater is off.

**Units.** Temperatures are shown in the unit the device is set to (°C or °F). Change it under
*Settings → Temperature unit*; the device itself switches too. − / + change the target by one degree of
that unit. Boost offsets are stored by the devices in whole °C, so in °F they may move by 1° or 2°.

**Presets.** Four temperatures below the target, 170°, 185°, 195° and 210° at first. Set the target,
tap the pencil (*Change presets*) and then the preset that should take that temperature. Each device
family has its own presets; they are stored in this browser.

**When a command fails.** If the device does not take a change, the app says so and reads the real state
back, so the screen does not show something that did not happen.

**Bottom navigation.** *Control*, *History* and *Settings* on every device, plus *Workflows* on the
desktop.

## Without a device

The connect screen offers three things that need no Bluetooth, in any browser:

- **Demo**: a simulated Volcano, Venty or Crafty to look around. It heats up faster than a real device,
  the header says *Demo, no real device*, and its sessions are not added to the history. Workflows and
  presets you change there are your real ones.
- **Workflows** and **History**: look at them and edit them. Starting a workflow needs a device.
- **Settings**: the app settings below.

## App settings and backup

At the end of *Settings* on every device, and under *Settings* on the connect screen:

| Setting | What it does |
|---|---|
| Language | English or German; at first the browser's language |
| Effects | glow and animations: off, subtle or strong |
| Notify when ready | notification when the target is reached while the app is in the background |
| Play sound | short chime when the target is reached |
| Save a backup | workflows, history and presets in one JSON file |
| Restore a backup | reads such a file, after a confirmation. Workflows and presets are **replaced**, sessions are added to the history |

The backup is a file on your device; the app does not send it anywhere.

## Desktop: Volcano Hybrid

![Desktop control](screenshot-volcano.png)

### Control

- **Target temperature**: − / + in 1° steps, held down to repeat, or one of the presets. Range
  40–230 °C.
- **Heater**: switches heating on or off; the card shows the target while it is on.
- **Pump**: switches the air pump on or off.

### Workflows

Automated sessions: heat to a temperature, hold, run the pump, next step. Run, pause, resume and stop
them, edit their steps, import and export them as JSON. While a workflow runs, a bar at the bottom of
every screen shows the current step and phase. Everything about workflows is on its own page:
**[Workflows](workflows.md)**.

### Settings

![Desktop settings](screenshot-volcano-settings.png)

| Setting | What it does |
|---|---|
| Automatic shutdown time | minutes until the device switches itself off after the last use |
| Device brightness | display brightness, 0–100 % |
| Vibration | haptic feedback, e.g. when the target is reached |
| Standby light | show the temperature on the display while cooling down |
| Temperature unit | °C or °F, on the device and in the app |
| Device runtime | total heating time, hours and minutes |
| Serial number, firmware | as reported by the device |
| Start analysis | [self-diagnosis](#self-diagnosis) |

## Portable: Venty and Veazy

![Portable control](screenshot-venty.png)

### Control

- **Heater mode**: *Off*, *Normal*, *Boost* or *Superboost*. *Effective* shows the temperature the
  device is heading for in the selected mode: base temperature plus the boost or superboost offset.
- **Base temperature**: − / + in 1° steps, range 40–210 °C.
- **Boost offset / Superboost offset**: how many degrees boost and superboost add on top of the base
  temperature.

When a Veazy is switched off with *Find my device* active, the control screen shows only a button that
makes it beep, and a hint how to switch it on again.

### Settings

![Portable settings](screenshot-venty-settings.png)

| Setting | What it does |
|---|---|
| LED brightness | 1–9 |
| Vibration | haptic feedback |
| Temperature unit | °C or °F |
| Permanent Bluetooth *(Veazy)* | keeps Bluetooth on while the device is off. Drains the battery faster |
| Boost & superboost visualization | LED animation while boosting |
| Permanent boost | disables the 90-second timeout of boost and superboost |
| Charge current optimization (eco) | charges more slowly, which is easier on the battery |
| Charge voltage limit (eco) | charges to a lower voltage: longer battery life, less capacity per charge |
| Device info | serial number, runtime, battery charging time, firmware, bootloader |
| Locate device *(Veazy)* | makes the device beep and blink |
| Start analysis | [self-diagnosis](#self-diagnosis) |
| Factory reset | resets the device settings, after a confirmation |

## Portable: Crafty and Crafty+

![Crafty control](screenshot-crafty.png)

### Control

- **Target temperature**: − / + in 1° steps, range 40–210 °C.
- **Heater**: on or off.
- **Boost offset**: degrees added when boost is used on the device.
- **Find my device** *(Crafty+)*: the device beeps and blinks for 30 seconds.
- Once the target is reached, a countdown shows when the device will switch itself off.

### Settings

![Crafty settings](screenshot-crafty-settings.png)

| Setting | What it does |
|---|---|
| Device brightness | LED brightness |
| Automatic shutdown time | time until the device switches itself off |
| Vibration | haptic feedback |
| Permanent Bluetooth | keeps Bluetooth on. Drains the battery faster |
| Charge indicator lamp | show the charging state with the LED |
| Device info | battery, runtime, serial number, firmware, Bluetooth firmware |
| Start analysis | [self-diagnosis](#self-diagnosis) |
| Factory reset | after a confirmation |

**Older firmware.** A Crafty with firmware older than 2.51 lacks most of the Bluetooth values. The app
detects it, shows a notice and offers what the device supports: target and current
temperature, boost, brightness and battery. The heater switch is not available on these units.

## Self-diagnosis

*Settings → Start analysis* reads the device's status registers and turns them into plain advice, for
example *Please let the device cool down*, *Please charge the device* or *Vibration is disabled*.
Settings that are fine but unusual (eco charging, permanent Bluetooth, low brightness) are listed as
hints.

If the device reports an actual error, the app shows an **error report**: a short block with the
serial number and the raw register values, meant for the manufacturer's support. The app never sends it
anywhere itself; pass it on yourself if you contact support. The analysis is an aid, not a repair tool and not an official diagnosis.

## How values are written

- **Buttons and sliders that change a number** (temperature, offsets, brightness, shutdown time) update
  the screen at once and write to the device 300 ms after your last change (500 ms on Venty / Veazy). Ten taps on +
  become one Bluetooth write. For 1 s after the write (1.5 s on Venty / Veazy), values coming back from the device do not overwrite
  what you see, so the number does not jump back while the device catches up.
- **Switches** (heater, pump, vibration …) are written immediately and confirmed by the device's next
  notification.
- **All Bluetooth operations run one after another** through a single queue. Nothing is lost when you
  tap quickly; it just runs in order. An operation that hangs is given up after 10 seconds, and the app
  connects again.

Details: [Architecture](architecture.md#writing-values).

---

Next: [Workflows](workflows.md) · [Troubleshooting](troubleshooting.md) · [Documentation index](overview.md)
