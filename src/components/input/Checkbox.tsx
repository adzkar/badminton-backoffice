import classNames from "classnames";
import { forwardRef, type MouseEvent } from "react";
import { Paragraph } from "@/components/text/Paragraph";

interface CheckboxProps {
  label?: string;
  onChecked: (value: boolean) => void;
  id: string;
  checked: boolean;
  disabled?: boolean;
  indeterminate?: boolean;
}

/**
 * Checkbox with optional `label` and `indeterminate` state. Controlled: pass `checked` and
 * `onChecked(nextValue)`. `id` is required. Below `lg`, the compact visual box gets a
 * transparent touch-sized hit area.
 */
const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>((props, forwardedRef) => {
  const { id, label, onChecked, checked, disabled, indeterminate = false } = props;

  const handleChange = (event: MouseEvent) => {
    event.stopPropagation();
    if (!disabled) {
      onChecked(!checked);
    }
  };

  return (
    <span
      className={classNames(label && "flex items-center gap-2")}
      ref={forwardedRef}
      aria-label={id}
    >
      <span
        className={classNames(
          "relative w-4 h-4 rounded border flex items-center justify-center transition-colors max-lg:touch-hit-area",
          !disabled && checked && !indeterminate && "bg-indigo-600 border-indigo-600",
          !disabled && indeterminate && "bg-white border-indigo-600",
          !disabled && !checked && !indeterminate && "border-gray-300 bg-white",
          disabled && "bg-gray-50 border-gray-200 cursor-not-allowed",
          !disabled && "cursor-pointer",
          label && "flex-shrink-0",
        )}
        onClick={handleChange}
      >
        {indeterminate ? (
          <span
            className={classNames(
              "w-2 h-0.5 rounded-sm block",
              disabled ? "bg-gray-400" : "bg-indigo-600",
            )}
          />
        ) : checked ? (
          <svg
            className={classNames("w-2.5 h-2.5", disabled ? "text-gray-400" : "text-white")}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        ) : null}
      </span>
      {label && (
        <Paragraph
          className={classNames(disabled ? "text-gray-400 cursor-not-allowed" : "cursor-pointer")}
          onClick={handleChange}
        >
          {label}
        </Paragraph>
      )}
    </span>
  );
});

Checkbox.displayName = "Checkbox";

export { Checkbox };
export type { CheckboxProps };
