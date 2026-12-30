---
description: >-
  Heat, hold and pump as one automatic sequence on the Volcano Hybrid: run, edit, import and export workflows.
---

# Workflows

A workflow runs a Volcano Hybrid session on its own: heat to a temperature, hold, pump, next step. Press
▶ on one of the four examples to try it.

> [!WARNING]
> A workflow switches a heating device on and off automatically. Stay with the device while it runs, keep
> the manufacturer's instructions in mind and stop it if anything looks wrong. See the
> [legal notice](legal.md#safety-and-intended-use).

![Workflow list](screenshot-volcano-workflows.png)

## Running, pausing, stopping

- **Start**: ▶ on a workflow. A bar at the bottom shows the step (*Step 3/11*), the phase (*Heating to
  180°*, *Holding*, *Pumping*) and the time left.
- **Pause**: stops the current step and the pump. The heater stays on.
- **Resume**: repeats that step from its beginning.
- **Stop**: ends the workflow, heater and pump off.

A workflow also ends by itself, switching heater and pump off and saying why, when

- the heater is switched off on the device or in the app,
- the temperature is not reached within 20 minutes,
- the device does not respond.

If heater or pump cannot be switched off, the app says so and offers to try again. Then switch the device
off by hand.

> [!CAUTION]
> The workflow runs **in the app**, not on the device. If the connection drops, the app cannot switch
> anything off: heater and pump keep their state until the device's auto-shutdown.

After a reconnect the app switches a running pump off and shows the workflow as paused. *Resume* works
for 15 minutes after the drop, as long as you did not reload the page.

**Keep the app visible.** In the background the browser may slow the page down and a step takes longer;
the app tells you when the pump ran longer than planned.

## How a workflow runs

| Step field | Meaning |
|---|---|
| Temperature | target in °C, 40–230, one decimal |
| Hold time | seconds to wait once the temperature is reached (0 = pump at once) |
| Pump time | seconds the air pump runs, at least 0.5 |

```mermaid
stateDiagram-v2
  direction TB
  [*] --> Heating: set target, heater on
  Heating --> Holding: within ±1 °C
  Holding --> Pumping: hold time over
  Pumping --> Heating: next step
  Pumping --> [*]: last step: heater and pump off
```

## Managing workflows

- **New**: an empty workflow, open for editing.
- **Tap a workflow** for its steps. The list shows their number and the total hold and pump time; heating
  comes on top.
- **⋯ menu**: rename, edit steps, share as a link, export, delete (undo in the notification).
- **Edit steps**: tap a step for temperature, hold and pump time; changes are saved at once. *Add step*
  copies the previous one. Temperatures use the Volcano's unit: the slider jumps 5°, −/+ change 1°. In °F
  the step is stored in °C with one decimal, so every whole °F is kept.
- **Without a device**: *Workflows* on the connect screen; everything works except starting.

### Import and export

The download button next to *New*:

| Action | Result |
|---|---|
| *Export workflow* | one workflow as `<name>_workflow.json` |
| *Import single workflow* | adds the workflow from such a file |
| *Export all workflows* | all as `all_workflows_<date>.json` |
| *Import all workflows* | **replaces** all your workflows after you confirm |

## Built-in examples

Created on first start; change or delete them freely.

| Name | Steps |
|---|---|
| Balloon | 170 → 220 °C in 5° steps, 5 s pump each (11 steps) |
| With pauses | 182, 192, 201, 220 °C |
| Mild | 175 → 195 °C in 5° steps |
| Strong | 174, 199, 213, 222 °C |

## File format

Plain JSON without IDs: every import creates a new copy.

<details>
<summary>Example: one workflow</summary>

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

</details>

<details>
<summary>Example: all workflows</summary>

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

</details>

Rules on import:

- `name` must be present, `workflowSteps` must be an array.
- `temperature`, `holdTimeInSeconds` and `pumpTimeInSeconds` must be numbers in every step.
- `exportedAt`, `version` and `totalWorkflows` are ignored.
- Temperatures outside 40–230 °C are clamped when the step runs.

A file that breaks a rule is rejected as a whole (*Invalid workflow file*); nothing changes.

## Where workflows are stored

Only in this browser, on this device ([details](privacy-security.md#what-is-stored-in-your-browser)).
Another browser, another phone or a private window starts with the examples, and clearing the site data
deletes them. Move them with export / import or a [backup](usage.md#app-settings-and-backup).

## Safety

Stay with the device while a workflow runs ([legal notice](legal.md#safety-and-intended-use)).
