import { createSignal, For } from "solid-js";
import { m } from "../paraglide/messages";
import { isLocale, type Locale, locales } from "../paraglide/runtime";
import {
  EFFECTS_LEVELS,
  type EffectsLevel,
  useEffects,
} from "../provider/EffectsProvider";
import { useToast } from "../provider/ToastProvider";
import { changeLocale, locale } from "../utils/locale";
import {
  getNotifyPreference,
  getSoundPreference,
  isNotificationSupported,
  setNotifyPreference,
  setSoundPreference,
} from "../utils/notify";
import { BackupSection } from "./BackupSection";
import { SettingRow, SettingSwitch, SettingsSection } from "./Settings";
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group";

const effectsLabels: Record<EffectsLevel, () => string> = {
  off: () => m.settings_effectsOff(),
  subtle: () => m.settings_effectsSubtle(),
  strong: () => m.settings_effectsStrong(),
};

/** In their own language, so everyone finds theirs */
const LANGUAGE_NAMES: Record<Locale, string> = {
  en: "English",
  de: "Deutsch",
};

/** Browser-side preferences that apply to every device */
export const AppSettingsSection = () => {
  const showToast = useToast();
  const effects = useEffects();
  const [notify, setNotify] = createSignal(getNotifyPreference());
  const [sound, setSound] = createSignal(getSoundPreference());

  const toggleNotify = async (enabled: boolean) => {
    const effective = await setNotifyPreference(enabled);
    setNotify(effective);
    if (enabled && !effective) {
      showToast({ message: m.settings_notifyBlocked() });
    }
  };

  return (
    <>
      <SettingsSection title={m.settings_sectionApp()}>
        <SettingRow label={m.settings_language()}>
          <ToggleGroup
            aria-label={m.settings_language()}
            value={locale()}
            onChange={(next) => isLocale(next) && changeLocale(next)}
          >
            <For each={locales}>
              {(option) => (
                <ToggleGroupItem value={option} lang={option}>
                  {LANGUAGE_NAMES[option]}
                </ToggleGroupItem>
              )}
            </For>
          </ToggleGroup>
        </SettingRow>
        <div class="flex flex-col gap-2.5 px-4 py-3.5">
          <div class="flex flex-col gap-0.5">
            <span id="effects-label" class="font-medium text-sm">
              {m.settings_effects()}
            </span>
            <span class="text-muted-foreground text-xs">
              {m.settings_effectsHint()}
            </span>
          </div>
          <ToggleGroup
            aria-labelledby="effects-label"
            value={effects.level()}
            onChange={(level) =>
              level && effects.setLevel(level as EffectsLevel)
            }
          >
            <For each={EFFECTS_LEVELS}>
              {(level) => (
                <ToggleGroupItem value={level}>
                  {effectsLabels[level]()}
                </ToggleGroupItem>
              )}
            </For>
          </ToggleGroup>
        </div>
        <SettingSwitch
          label={m.settings_notifyReached()}
          description={
            isNotificationSupported()
              ? m.settings_notifyReachedHint()
              : m.settings_notifyUnsupported()
          }
          checked={notify()}
          disabled={!isNotificationSupported()}
          onChange={toggleNotify}
        />
        <SettingSwitch
          label={m.settings_sound()}
          description={m.settings_soundHint()}
          checked={sound()}
          onChange={(enabled) => {
            setSoundPreference(enabled);
            setSound(enabled);
          }}
        />
      </SettingsSection>
      <BackupSection />
    </>
  );
};
