---
description: >-
  Heat, hold and pump as one automatic sequence on the Volcano Hybrid: run, edit, import and export workflows.
---

# Workflows

Workflows automate a session on the desktop device (Volcano Hybrid): a list of steps, each one
heating to a temperature, optionally holding it, then running the air pump. They are stored in your
browser and can be shared as JSON files.

![Workflow list](screenshot-volcano-workflows.png)

## Contents

- [How a workflow runs](#how-a-workflow-runs)
- [Running, pausing, stopping](#running-pausing-stopping)
- [Managing workflows](#managing-workflows)
- [Built-in examples](#built-in-examples)
- [File format](#file-format)
- [Where workflows are stored](#where-workflows-are-stored)
- [Safety](#safety)

## How a workflow runs

Each step has three values:

| Field | Unit | Meaning |
|---|---|---|
| Temperature | °C | target for this step (40–230), up to one decimal |
| Hold time | seconds | how long to wait once the temperature is reached, before pumping (0 = pump at once) |
| Pump time | seconds | how long the air pump runs (at least 0.5 s) |

For every step the app

1. sets the target temperature,
2. waits 0.75 s and switches the heater on if it is off,
3. checks the current temperature every 1.5 s until it is within **±1 °C** of the target,
4. waits the hold time,
5. switches the pump on, waits the pump time and switches it off again.

Then the next step starts. After the last step, the heater and the pump are switched off.

```mermaid
stateDiagram-v2
  direction LR
  [*] --> Heating: set target, heater on
  Heating --> Holding: within ±1 °C
  Holding --> Pumping: hold time over
  Pumping --> Heating: next step
  Pumping --> [*]: last step: heater and pump off
```

## Running, pausing, stopping

- **Start**: the ▶ button on a workflow. A bar at the bottom of every screen shows *Step 3/11*, the
  phase (*Heating to 180°*, *Holding*, *Pumping*) and the time left in that phase.
- **Pause**: interrupts the current step at once and switches the pump off. The heater stays on.
- **Resume**: repeats the interrupted step from its beginning.
- **Stop**: ends the workflow and switches heater and pump off.

A workflow also ends by itself, with heater and pump switched off and a message why, when

- the heater is switched off on the device or in the app,
- the temperature is not reached within 20 minutes,
- the device does not respond.

If heater or pump cannot be switched off, the app says so and offers to try again. Then switch the
device off by hand.

**Lost connection.** The workflow runs **in the app**, not on the device. When the connection drops,
the app cannot switch anything off: heater and pump keep their last state on the device, which then
follows its own auto-shutdown. Once the app is connected again it switches a running pump off and
shows the workflow as paused at the interrupted step. *Resume* continues it, for up to 15 minutes
after the drop and as long as the page was not reloaded.

**In the background.** The screen stays on while a workflow runs. If you switch to another app or lock
the phone, the browser may slow the page down or suspend it, and a step then takes longer. The app
tells you when the pump ran longer than planned. Keep the app visible during a workflow.

## Managing workflows

- **New**: creates an empty workflow and opens its steps.
- **Tap a workflow** to open its steps. The list shows their number and how long holding and pumping
  take in total; heating comes on top, it depends on the device.
- **⋯ menu** on a workflow: rename, edit steps, share as a link, export, delete. Deleting can be undone
  from the notification that appears.
- **Edit steps**: tap a step to unfold its temperature, hold time and pump time; changes are saved at
  once. *Add step* adds one with the values of the step before. The temperature is edited in the unit
  set on the Volcano: the slider jumps in 5° steps (°C or °F), the −/+ buttons next to it change
  single degrees. In Fahrenheit mode the step is stored in °C with one decimal, so every whole °F is
  kept exactly.
- **Without a device**: *Workflows* on the connect screen opens the same list. Everything works there
  except starting a workflow.
- **Import & export** (the download button next to *New*):
  - *Export workflow*: one workflow as `<name>_workflow.json`.
  - *Import single workflow*: adds the workflow from such a file.
  - *Export all workflows*: everything as `all_workflows_<date>.json`.
  - *Import all workflows*: **replaces** all existing workflows with the ones from the file, after a
    confirmation.

## Built-in examples

On first start the app creates four workflows you can change or delete:

| Name | Steps |
|---|---|
| Balloon | 170 → 220 °C in 5° steps, 5 s pump each (11 steps) |
| With pauses | 182, 192, 201, 220 °C |
| Mild | 175 → 195 °C in 5° steps |
| Strong | 174, 199, 213, 222 °C |

## File format

Files are plain JSON. IDs are not exported; every import gets fresh ones, so importing the same file
twice gives two independent copies.

**One workflow** (`Export workflow`):

```json
{
  "name": "Evening",
  "workflowSteps": [
    { "temperature": 175, "holdTimeInSeconds": 0, "pumpTimeInSeconds": 8 },
    { "temperature": 185, "holdTimeInSeconds": 10, "pumpTimeInSeconds": 8 },
    { "temperature": 195, "holdTimeInSeconds": 10, "pumpTimeInSeconds": 10 }
  ],
  "exportedAt": "2026-10-04T18:00:00.000Z",
  "version": "1.0"
}
```

**All workflows** (`Export all workflows`):

```json
{
  "workflows": [
    { "name": "Evening", "workflowSteps": [ … ] },
    { "name": "Balloon", "workflowSteps": [ … ] }
  ],
  "exportedAt": "2026-10-04T18:00:00.000Z",
  "version": "1.0",
  "totalWorkflows": 2
}
```

Rules on import:

- `name` must be present, `workflowSteps` must be an array.
- `temperature`, `holdTimeInSeconds` and `pumpTimeInSeconds` must be numbers in every step.
- `exportedAt`, `version` and `totalWorkflows` are informational and ignored.
- Temperatures outside 40–230 °C are clamped to that range when the step runs.

A file that breaks a rule is rejected as a whole with *Invalid workflow file*; nothing is changed.

## Where workflows are stored

In the browser's IndexedDB (database `VolcanoWorkflowDB`, store `keyValueStore`, keys `workflowList`
and `selectedWorkflowId`). They stay on this device and in this browser profile: another browser,
another phone or a private window starts with the examples. Use export / import or a
[backup](usage.md#app-settings-and-backup) to move them.
Clearing the site data in the browser deletes them. See [Privacy & security](privacy-security.md).

## Safety

A workflow switches a heating device on and off automatically. Stay with the device while a workflow
runs, keep the manufacturer's instructions in mind and stop the workflow if anything looks wrong. See
the [legal notice](legal.md#safety-and-intended-use).

---

Next: [Usage](usage.md) · [Architecture](architecture.md#workflows) · [Documentation index](overview.md)
