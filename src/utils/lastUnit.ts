const STORAGE_KEY = "lastTemperatureUnit";

/**
 * The unit the last device showed, for the pages that work without one.
 * True for °C.
 */
export const readLastUnitIsCelsius = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "F";
  } catch {
    return true;
  }
};

export const storeLastUnit = (isCelsius: boolean) => {
  try {
    localStorage.setItem(STORAGE_KEY, isCelsius ? "C" : "F");
  } catch {
    // The next visit without a device shows °C
  }
};
