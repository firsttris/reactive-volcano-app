import { AppSettingsSection } from "../components/AppSettingsSection";
import { PageTitle } from "../components/DeviceShell";
import { m } from "../paraglide/messages";

/** The settings that belong to the app rather than to a device */
export const OfflineSettingsView = () => (
  <>
    <PageTitle>{m.settings_title()}</PageTitle>
    <AppSettingsSection />
  </>
);
