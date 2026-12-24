import { createSignal } from "solid-js";
import {
  getLocale,
  type Locale,
  overwriteGetLocale,
  setLocale,
} from "../paraglide/runtime";

/**
 * Makes the language reactive: every message reads it through getLocale, so
 * changing it updates the page in place. A reload, as Paraglide would do by
 * default, would cut the Bluetooth connection.
 */
const [locale, setLocaleSignal] = createSignal<Locale>(getLocale());
overwriteGetLocale(locale);
document.documentElement.lang = locale();

export { locale };

/** Changes the language and remembers it in this browser */
export const changeLocale = (next: Locale) => {
  // Stores it; the app itself reads the signal
  setLocale(next, { reload: false });
  setLocaleSignal(next);
  document.documentElement.lang = next;
};
