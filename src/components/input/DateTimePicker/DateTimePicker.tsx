import classNames from "classnames";
import { useMemo } from "react";
import { Icon } from "@iconify/react";
import type { DateTimePickerProps } from "../types";

/**
 * Format Date to datetime-local input value (YYYY-MM-DDTHH:mm)
 */
const toDateTimeLocalString = (date: Date | null): string => {
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

/**
 * Parse datetime-local string to Date
 */
const fromDateTimeLocalString = (value: string): Date | null => {
  if (!value) return null;
  const date = new Date(value);
  return isNaN(date.getTime()) ? null : date;
};

/**
 * Format Date to datetime-local min/max attribute (YYYY-MM-DDTHH:mm)
 */
const toMinMaxString = (date: Date | null | undefined): string | undefined => {
  if (!date) return undefined;
  return toDateTimeLocalString(date);
};

/** Date and time picker in a popover (used in the match, phase, round and tournament forms). */
export const DateTimePicker = (props: DateTimePickerProps) => {
  const {
    className,
    placeholder,
    onChange,
    minDate,
    maxDate,
    name,
    value,
    disabled,
    error,
    label,
    direction = "row",
    size = "md",
    required = false,
    message,
    success,
    prefixIcon,
    suffixIcon,
  } = props;

  const inputValue = useMemo(() => toDateTimeLocalString(value), [value]);
  const minValue = useMemo(() => toMinMaxString(minDate), [minDate]);
  const maxValue = useMemo(() => toMinMaxString(maxDate), [maxDate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = fromDateTimeLocalString(e.target.value);
    onChange(newValue);
  };

  return (
    <div
      className={classNames("flex", direction === "row" ? "flex-row gap-4" : "flex-col", className)}
    >
      {label && (
        <label
          htmlFor={name}
          className={classNames(
            "block text-secondary",
            direction === "row" ? "flex items-center flex-shrink-0 w-32 text-sm" : "text-xs mb-1",
            size === "md" && direction === "row" && "h-9.5",
            size === "sm" && direction === "row" && "h-8.5",
          )}
        >
          {required && <span className="text-error mr-1">*</span>}
          {label}
        </label>
      )}
      <div className={classNames("relative", direction === "row" ? "min-w-0 flex-1" : "")}>
        <div className="relative flex items-center">
          {prefixIcon && (
            <div className="absolute left-3 flex items-center pointer-events-none">
              {prefixIcon}
            </div>
          )}
          <input
            id={name}
            name={name}
            type="datetime-local"
            value={inputValue}
            onChange={handleChange}
            disabled={disabled}
            required={required}
            min={minValue}
            max={maxValue}
            placeholder={placeholder}
            className={classNames(
              "input w-full min-w-0",
              error ? "border-error" : undefined,
              success ? "border-success" : undefined,
              prefixIcon ? "pl-10" : undefined,
              suffixIcon ? "pr-10" : undefined,
              size === "sm" ? "text-xs h-8.5" : undefined,
            )}
          />
          {suffixIcon ? (
            <div className="absolute right-3 flex items-center pointer-events-none">
              {suffixIcon}
            </div>
          ) : (
            <div className="absolute right-3 flex items-center pointer-events-none">
              <Icon icon="ri:calendar-schedule-line" className="text-md text-tertiary" />
            </div>
          )}
        </div>
        {message && (
          <p
            className={classNames(
              "text-xs mt-1",
              error ? "text-error" : success ? "text-success" : "text-tertiary",
            )}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
};
