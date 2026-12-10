import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import classNames from "classnames";
import { Icon } from "@iconify/react";
import { createPortal } from "react-dom";
import { subscribeAlerts } from "@/utils/alertEmitter";
import "./index.css";

export type AlertSeverity = "success" | "error" | "warning" | "info";

export type AlertOptions = {
  severity: AlertSeverity;
  message: ReactNode | string;
  duration?: number;
};

type AlertItem = AlertOptions & {
  id: string;
  exiting: boolean;
};

type AlertContextValue = {
  showAlert: (options: AlertOptions) => void;
};

const AlertContext = createContext<AlertContextValue | null>(null);

const ALERT_ANIMATION_DURATION = 250;
const ALERT_DEFAULT_DURATION = 4000;

const SEVERITY_CONFIG: Record<
  AlertSeverity,
  { icon: string; containerClass: string; iconClass: string; barClass: string }
> = {
  success: {
    icon: "ri:checkbox-circle-line",
    containerClass: "border-l-4 border-green-400 bg-white",
    iconClass: "text-green-400",
    barClass: "bg-green-400",
  },
  error: {
    icon: "ri:error-warning-line",
    containerClass: "border-l-4 border-red-400 bg-white",
    iconClass: "text-red-400",
    barClass: "bg-red-400",
  },
  warning: {
    icon: "ri:alert-line",
    containerClass: "border-l-4 border-amber-400 bg-white",
    iconClass: "text-amber-400",
    barClass: "bg-amber-400",
  },
  info: {
    icon: "ri:information-line",
    containerClass: "border-l-4 border-blue-400 bg-white",
    iconClass: "text-blue-400",
    barClass: "bg-blue-400",
  },
};

type AlertItemProps = {
  item: AlertItem;
  onDismiss: (id: string) => void;
};

function AlertItemComponent({ item, onDismiss }: AlertItemProps) {
  const config = SEVERITY_CONFIG[item.severity];
  const duration = item.duration ?? ALERT_DEFAULT_DURATION;
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!progressRef.current) return;
    const el = progressRef.current;
    el.style.transition = `width ${duration}ms linear`;
    requestAnimationFrame(() => {
      el.style.width = "0%";
    });
  }, [duration]);

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={classNames(
        "alert-base relative flex items-start gap-3 rounded-xs shadow-lg px-4 py-3 min-w-72 max-w-sm overflow-hidden",
        config.containerClass,
        item.exiting ? "alert-exit-right" : "alert-enter-right",
      )}
    >
      <Icon
        icon={config.icon}
        className={classNames("w-5 h-5 mt-0.5 shrink-0", config.iconClass)}
      />
      <div className="flex-1 text-sm text-stone-800 leading-snug">{item.message}</div>
      <button
        onClick={() => onDismiss(item.id)}
        aria-label="Dismiss alert"
        className="shrink-0 text-stone-400 hover:text-stone-600 transition-colors"
      >
        <Icon icon="ri:close-line" className="w-4 h-4" />
      </button>
      <div
        ref={progressRef}
        className={classNames("absolute bottom-0 left-0 h-0.5 w-full", config.barClass)}
        style={{ opacity: 0.6 }}
      />
    </div>
  );
}

export type AlertProviderProps = {
  children: ReactNode;
};

/**
 * Provides toast alerts to the app and renders them. Mounted once at the root; do not mount
 * it again. Show alerts with the `useAlert()` hook (`src/hooks/useAlert.ts`), which calls
 * `showAlert({ severity, message, duration? })`. It only works inside React components.
 * It also subscribes to `emitAlert` (`src/utils/alertEmitter.ts`) so the global TanStack cache
 * error handlers can raise alerts from outside React.
 */
export function AlertProvider({ children }: AlertProviderProps) {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, exiting: true } : a)));
    setTimeout(() => {
      setAlerts((prev) => prev.filter((a) => a.id !== id));
    }, ALERT_ANIMATION_DURATION);
  }, []);

  const showAlert = useCallback(
    (options: AlertOptions) => {
      const id = crypto.randomUUID();
      const duration = options.duration ?? ALERT_DEFAULT_DURATION;

      setAlerts((prev) => [...prev, { ...options, id, exiting: false }]);

      const timer = setTimeout(() => {
        dismiss(id);
        timersRef.current.delete(id);
      }, duration);

      timersRef.current.set(id, timer);
    },
    [dismiss],
  );

  useEffect(() => subscribeAlerts(showAlert), [showAlert]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      {createPortal(
        <div
          className="fixed top-4 right-4 flex flex-col gap-2 pointer-events-none"
          style={{ zIndex: "var(--z-toast, 9999)" }}
        >
          {alerts.map((item) => (
            <div key={item.id} className="pointer-events-auto">
              <AlertItemComponent item={item} onDismiss={dismiss} />
            </div>
          ))}
        </div>,
        document.body,
      )}
    </AlertContext.Provider>
  );
}

export function useAlertContext(): AlertContextValue {
  const ctx = useContext(AlertContext);
  if (!ctx) {
    throw new Error("useAlertContext must be used within AlertProvider");
  }
  return ctx;
}
