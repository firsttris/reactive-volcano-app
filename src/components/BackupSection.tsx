import { createSignal } from "solid-js";
import { readAllPresets, storeAllPresets } from "../hooks/usePresets";
import { m } from "../paraglide/messages";
import { useHistory } from "../provider/HistoryProvider";
import { useToast } from "../provider/ToastProvider";
import { useWorkflowContext } from "../provider/WorkflowProvider";
import { type Backup, parseBackupFile, toBackupFile } from "../utils/backup";
import { downloadJson, pickJsonFile } from "../utils/files";
import { Download, Upload } from "./icons";
import { SettingRow, SettingsSection } from "./Settings";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import { Button } from "./ui/button";

/** Workflows, history and presets in one file, e.g. for a new phone */
export const BackupSection = () => {
  const { sharedWorkflows, replaceWorkflows } = useWorkflowContext();
  const history = useHistory();
  const showToast = useToast();
  // Restoring replaces things, so it needs a confirmation first
  const [pending, setPending] = createSignal<Backup>();

  const save = () => {
    const now = new Date();
    downloadJson(
      `volcano_app_backup_${now.toISOString().split("T")[0]}.json`,
      toBackupFile(
        {
          workflows: sharedWorkflows(),
          sessions: history.sessions(),
          presets: readAllPresets(),
        },
        now
      )
    );
  };

  const pick = () =>
    pickJsonFile(async (file) => {
      let backup: Backup | null = null;
      try {
        backup = parseBackupFile(JSON.parse(await file.text()));
      } catch (error) {
        console.error("Reading the backup failed:", error);
      }
      if (backup) setPending(backup);
      else showToast({ message: m.backup_invalid() });
    });

  const restore = () => {
    const backup = pending();
    setPending(undefined);
    if (!backup) return;
    replaceWorkflows(backup.workflows);
    history.merge(backup.sessions);
    storeAllPresets(backup.presets);
    showToast({ message: m.backup_restored() });
  };

  return (
    <SettingsSection title={m.backup_title()}>
      <SettingRow label={m.backup_save()} description={m.backup_saveHint()}>
        <Button variant="secondary" size="sm" onClick={save}>
          <Download />
          {m.backup_saveAction()}
        </Button>
      </SettingRow>
      <SettingRow
        label={m.backup_restore()}
        description={m.backup_restoreHint()}
      >
        <Button variant="secondary" size="sm" onClick={pick}>
          <Upload />
          {m.backup_restoreAction()}
        </Button>
      </SettingRow>

      <AlertDialog
        open={!!pending()}
        onOpenChange={(open) => !open && setPending(undefined)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{m.backup_restore()}</AlertDialogTitle>
            <AlertDialogDescription>
              {m.backup_restoreConfirm({
                workflows: pending()?.workflows.length ?? 0,
                sessions: pending()?.sessions.length ?? 0,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose variant="outline">
              {m.common_cancel()}
            </AlertDialogClose>
            <Button onClick={restore}>
              <Upload />
              {m.backup_restoreAction()}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SettingsSection>
  );
};
