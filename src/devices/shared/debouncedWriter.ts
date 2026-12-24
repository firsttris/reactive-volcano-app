/**
 * Delays writes until a value stops changing (e.g. repeated +/- clicks) and
 * reports which values are "held": while a write is pending, and for a short
 * time after it, polled device values must not overwrite the local value.
 */
export interface DebouncedWriter<K extends string> {
  schedule(key: K, write: () => Promise<void>): void;
  isHeld(key: K): boolean;
  dispose(): void;
}

export const createDebouncedWriter = <K extends string>(options: {
  debounceMs: number;
  holdAfterWriteMs: number;
  now?: () => number;
  /** The value was not written; it is no longer held by then */
  onError?: (error: unknown) => void;
}): DebouncedWriter<K> => {
  const now = options.now ?? Date.now;
  const timers = new Map<K, ReturnType<typeof setTimeout>>();
  const holdUntil = new Map<K, number>();

  return {
    schedule(key, write) {
      clearTimeout(timers.get(key));
      holdUntil.set(key, Number.POSITIVE_INFINITY);
      timers.set(
        key,
        setTimeout(async () => {
          timers.delete(key);
          // A newer value may be scheduled while this one is written
          const hold = (ms: number) => {
            if (!timers.has(key)) holdUntil.set(key, now() + ms);
          };
          try {
            await write();
            hold(options.holdAfterWriteMs);
          } catch (error) {
            console.error(`Failed to write ${key}:`, error);
            hold(0);
            options.onError?.(error);
          }
        }, options.debounceMs)
      );
    },
    isHeld(key) {
      return now() < (holdUntil.get(key) ?? 0);
    },
    dispose() {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
      holdUntil.clear();
    },
  };
};
