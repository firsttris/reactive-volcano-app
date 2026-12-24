import { toPresets } from "./presets";
import { type Session, toSession } from "./sessionHistory";
import { parseWorkflowFile, type SharedWorkflow } from "./workflowShare";

const BACKUP_TYPE = "reactive-volcano-app-backup";

/** Everything the app stores that would be a pity to lose */
export interface Backup {
  workflows: SharedWorkflow[];
  sessions: Session[];
  /** By device family */
  presets: Record<string, number[]>;
}

export const toBackupFile = (backup: Backup, now: Date) => ({
  type: BACKUP_TYPE,
  version: 1,
  exportedAt: now.toISOString(),
  ...backup,
});

/** The backup in a file, or null if anything in it is invalid */
export const parseBackupFile = (data: unknown): Backup | null => {
  if (typeof data !== "object" || data === null) return null;
  const file = data as Record<string, unknown>;
  if (
    file.type !== BACKUP_TYPE ||
    !Array.isArray(file.workflows) ||
    !Array.isArray(file.sessions)
  ) {
    return null;
  }
  const workflows = file.workflows.map(parseWorkflowFile);
  const sessions = file.sessions.map(toSession);
  if (workflows.includes(null) || sessions.includes(null)) return null;

  const presets: Backup["presets"] = {};
  for (const [family, stored] of Object.entries(file.presets ?? {})) {
    const valid = toPresets(stored);
    if (valid) presets[family] = valid;
  }
  return {
    workflows: workflows.filter((workflow) => workflow !== null),
    sessions: sessions.filter((session) => session !== null),
    presets,
  };
};
