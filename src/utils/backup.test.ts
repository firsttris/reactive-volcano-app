import { describe, expect, it } from "vitest";
import { type Backup, parseBackupFile, toBackupFile } from "./backup";
import { mergeSessions, type Session } from "./sessionHistory";

const session = (id: string, startedAt = 1): Session => ({
  id,
  device: "Venty",
  startedAt,
  durationSeconds: 60,
  maxTarget: 185,
  peakTemp: null,
  heatUpSeconds: null,
  pumpCycles: 0,
  samples: [[0, 24]],
});

const backup: Backup = {
  workflows: [
    {
      name: "Evening",
      workflowSteps: [
        { temperature: 180, holdTimeInSeconds: 5, pumpTimeInSeconds: 10 },
      ],
    },
  ],
  sessions: [session("a")],
  presets: { volcano: [170, 180, 190, 200] },
};

describe("parseBackupFile", () => {
  const file = JSON.parse(JSON.stringify(toBackupFile(backup, new Date(0))));

  it("restores what was saved", () => {
    expect(parseBackupFile(file)).toEqual(backup);
  });

  it("refuses other files and broken content", () => {
    expect(parseBackupFile({ workflows: [], sessions: [] })).toBeNull();
    expect(parseBackupFile("text")).toBeNull();
    expect(parseBackupFile({ ...file, sessions: [{ id: 1 }] })).toBeNull();
    expect(parseBackupFile({ ...file, workflows: [{}] })).toBeNull();
  });

  it("skips unusable presets", () => {
    expect(
      parseBackupFile({ ...file, presets: { volcano: ["x"] } })?.presets
    ).toEqual({});
  });
});

it("merges sessions without duplicates, newest first", () => {
  expect(
    mergeSessions([session("b", 2)], [session("a", 1), session("b", 2)]).map(
      (s) => s.id
    )
  ).toEqual(["b", "a"]);
});

it("restores a workflow with more steps than a share link may hold", () => {
  const step = {
    temperature: 185,
    holdTimeInSeconds: 0,
    pumpTimeInSeconds: 5,
  };
  const workflows = [
    { name: "Long", workflowSteps: Array.from({ length: 51 }, () => step) },
  ];
  const file = toBackupFile(
    { workflows, sessions: [], presets: {} },
    new Date()
  );
  expect(parseBackupFile(JSON.parse(JSON.stringify(file)))?.workflows).toEqual(
    workflows
  );
});
