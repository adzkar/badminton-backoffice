import classNames from "classnames";
import type { TabItem, TabsProps, TabsSize, TabsVariant } from "./type";

/**
 * Controlled tab bar. Keep `activeKey` in state (or derive it from the route) and update it
 * in `onChange`; it does not render tab content itself. Below `lg` tabs wrap onto more lines and
 * long labels break, so user-entered labels cannot widen the page.
 *
 * @example
 * <Tabs tabs={[{ key: "a", label: "A" }]} activeKey={key} onChange={setKey} variant="pill" />
 */
export const Tabs = (props: TabsProps) => {
  const {
    tabs,
    activeKey,
    onChange,
    variant = "underline",
    size = "md",
    className,
    fullWidth = false,
  } = props;

  return (
    <div
      className={classNames(
        "flex max-lg:flex-wrap",
        variant === "underline" && "border-b border-[var(--color-border)]",
        variant === "pill" && "bg-[var(--color-bg-tertiary)] p-1 rounded-[var(--radius-md)]",
        className,
      )}
      role="tablist"
    >
      {tabs.map((tab) => (
        <TabTrigger
          key={tab.key}
          tab={tab}
          isActive={tab.key === activeKey}
          variant={variant}
          size={size}
          fullWidth={fullWidth}
          onClick={() => !tab.disabled && onChange(tab.key)}
        />
      ))}
    </div>
  );
};

interface TabTriggerProps {
  tab: TabItem;
  isActive: boolean;
  variant: TabsVariant;
  size: TabsSize;
  fullWidth: boolean;
  onClick: () => void;
}

const TabTrigger = ({ tab, isActive, variant, size, fullWidth, onClick }: TabTriggerProps) => {
  return (
    <button
      role="tab"
      aria-selected={isActive}
      aria-disabled={tab.disabled}
      disabled={tab.disabled}
      onClick={onClick}
      className={classNames(
        "inline-flex items-center gap-[var(--space-2)] font-medium whitespace-nowrap cursor-pointer transition-all",
        "duration-[var(--duration-fast)] max-lg:min-h-touch",
        "max-lg:max-w-full max-lg:whitespace-normal max-lg:text-left max-lg:wrap-anywhere",
        sizeMap[size],
        fullWidth && "flex-1 justify-center",
        variant === "underline" && [
          "border-b-2 -mb-px",
          isActive
            ? "border-[var(--color-accent)] text-[var(--color-accent)]"
            : "border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)]",
        ],
        variant === "pill" && [
          "rounded-[var(--radius-sm)]",
          isActive
            ? "bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] shadow-[var(--shadow-sm)]"
            : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
        ],
        tab.disabled && "opacity-50 cursor-not-allowed",
      )}
    >
      {tab.icon && <span className="inline-flex items-center">{tab.icon}</span>}
      {tab.label}
    </button>
  );
};

const sizeMap: Record<TabsSize, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-base",
};
