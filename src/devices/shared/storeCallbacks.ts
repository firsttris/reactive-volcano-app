/** What the device stores report to the app */
export interface StoreCallbacks {
  /** The first reads failed */
  onStartFailed?: (error: unknown) => void;
  /** The device did not take over a change the user made */
  onCommandFailed?: (error: unknown) => void;
}
