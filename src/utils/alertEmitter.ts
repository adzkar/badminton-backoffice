import type { AlertOptions } from "@/components/alert";

type Listener = (options: AlertOptions) => void;

const listeners = new Set<Listener>();

/**
 * Tiny pub/sub that lets code running outside React (the TanStack `MutationCache` /
 * `QueryCache` handlers in `src/main.tsx`) raise a toast alert.
 *
 * `AlertProvider` subscribes once; components keep using `useAlert()`. Use `emitAlert` only
 * outside React. Without a subscriber (provider not mounted yet) the alert is dropped.
 */
export function emitAlert(options: AlertOptions): void {
  listeners.forEach((listener) => listener(options));
}

/** Subscribes to emitted alerts. Returns the unsubscribe function. */
export function subscribeAlerts(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
