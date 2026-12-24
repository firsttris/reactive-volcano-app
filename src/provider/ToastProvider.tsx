import type { JSX } from "@solidjs/web";
import {
  createContext,
  createSignal,
  onCleanup,
  Show,
  useContext,
} from "solid-js";

const TOAST_DURATION_MS = 5000;
// Long enough to reach the action with the keyboard or a screen reader
const ACTION_TOAST_DURATION_MS = 10_000;

interface ToastOptions {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Stays until its action is used or another toast replaces it */
  persistent?: boolean;
}

const ToastContext = createContext<(options: ToastOptions) => void>();

/** Shows one short message at a time, optionally with an action (e.g. undo) */
export const ToastProvider = (props: { children: JSX.Element }) => {
  const [toast, setToast] = createSignal<ToastOptions>();
  // For the timer: a read right after a write still gives the old toast
  let shown: ToastOptions | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));

  const hide = () => {
    clearTimeout(timer);
    shown = undefined;
    setToast(undefined);
  };

  const startTimer = () => {
    clearTimeout(timer);
    if (!shown || shown.persistent) return;
    timer = setTimeout(
      hide,
      shown.actionLabel ? ACTION_TOAST_DURATION_MS : TOAST_DURATION_MS
    );
  };

  const show = (options: ToastOptions) => {
    shown = options;
    setToast(options);
    startTimer();
  };

  const runAction = () => {
    const current = toast();
    hide();
    current?.onAction?.();
  };

  return (
    <ToastContext value={show}>
      {props.children}
      <Show when={toast()}>
        {(current) => (
          <div
            role="status"
            // Paused while the pointer or focus is on it
            onPointerEnter={() => clearTimeout(timer)}
            onPointerLeave={startTimer}
            onFocusIn={() => clearTimeout(timer)}
            onFocusOut={startTimer}
            class="fade-in-0 slide-in-from-bottom-4 fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] left-1/2 z-40 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 animate-in items-center gap-4 rounded-2xl border bg-popover py-3 pr-3 pl-4 text-popover-foreground text-sm shadow-2xl"
          >
            <span>{current().message}</span>
            <Show when={current().actionLabel}>
              <button
                type="button"
                class="h-8 shrink-0 rounded-lg px-3 font-semibold text-primary-text transition-colors hover:bg-primary-soft"
                onClick={runAction}
              >
                {current().actionLabel}
              </button>
            </Show>
          </div>
        )}
      </Show>
    </ToastContext>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within a ToastProvider");
  return context;
};
