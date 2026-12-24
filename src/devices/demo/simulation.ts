import type { UpdateListener } from "../shared/characteristicDevice";

const ROOM_TEMPERATURE = 24;
const TICK_MS = 1_000;
// Much faster than a real device, so a demo does not take minutes
const HEATING_PER_TICK = 4;
const COOLING_PER_TICK = 1;

/** The temperature one tick later */
export const nextTemperature = (
  current: number,
  target: number,
  heating: boolean
) => {
  const goal = heating ? target : ROOM_TEMPERATURE;
  return current < goal
    ? Math.min(goal, current + HEATING_PER_TICK)
    : Math.max(goal, current - COOLING_PER_TICK);
};

/**
 * Values of a simulated device: a change reaches the listeners like a
 * notification, and `tick` lets time pass while the demo runs.
 */
export const createSimulation = <Values extends object>(
  initial: Values,
  tick: (values: Values) => Partial<Values>
) => {
  let values = initial;
  let timer: ReturnType<typeof setInterval> | undefined;
  const listeners = new Set<UpdateListener<Values>>();
  const emit = (update: Partial<Values>) => {
    for (const listener of listeners) listener(update);
  };
  const change = (update: Partial<Values>) => {
    values = { ...values, ...update };
    emit(update);
  };

  return {
    values: () => values,
    set: async (update: Partial<Values>) => change(update),
    subscribe(listener: UpdateListener<Values>) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    async start() {
      // Like a real device, not before the caller is done
      await Promise.resolve();
      emit(values);
      timer = setInterval(() => change(tick(values)), TICK_MS);
    },
    refresh: async () => emit(values),
    async dispose() {
      clearInterval(timer);
      listeners.clear();
    },
  };
};
