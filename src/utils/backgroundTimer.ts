/**
 * Timers that keep their pace while the page is in the background. Browsers
 * slow setTimeout down to once a minute in hidden tabs, which would leave the
 * pump running; timers in a worker are exempt. A page the system suspends
 * completely (a locked phone) still stops, nothing in a page can prevent that.
 */
const WORKER_SOURCE = `
const timers = new Map();
onmessage = ({ data: { id, ms } }) => {
  clearTimeout(timers.get(id));
  if (ms === undefined) timers.delete(id);
  else timers.set(id, setTimeout(() => {
    timers.delete(id);
    postMessage(id);
  }, ms));
};`;

interface Pending {
  run: () => void;
  dueAt: number;
}

const pending = new Map<number, Pending>();
let nextId = 0;
// undefined: not started yet, null: not available here
let worker: Worker | null | undefined;

const fire = (id: number) => {
  const timer = pending.get(id);
  pending.delete(id);
  timer?.run();
};

const fallBack = () => {
  worker = null;
  for (const [id, { dueAt }] of pending) {
    setTimeout(() => fire(id), Math.max(0, dueAt - Date.now()));
  }
};

const getWorker = () => {
  if (worker !== undefined) return worker;
  if (typeof Worker === "undefined") {
    worker = null;
    return worker;
  }
  try {
    const url = URL.createObjectURL(
      new Blob([WORKER_SOURCE], { type: "text/javascript" })
    );
    worker = new Worker(url);
    worker.onmessage = ({ data }: MessageEvent<number>) => fire(data);
    worker.onerror = fallBack;
  } catch {
    worker = null;
  }
  return worker;
};

/** Like setTimeout; returns a function that cancels it */
export const setBackgroundTimeout = (run: () => void, ms: number) => {
  const id = nextId++;
  pending.set(id, { run, dueAt: Date.now() + ms });
  const active = getWorker();
  if (active) active.postMessage({ id, ms });
  else setTimeout(() => fire(id), ms);
  return () => {
    pending.delete(id);
    worker?.postMessage({ id });
  };
};
