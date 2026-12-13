import classNames from "classnames";
import { useState, useCallback } from "react";
import { Popover } from "@/components/popover/Popover";
import { Caption } from "@/components/text/Caption";
import type { TimePickerProps } from "../types";
import { buildHours, buildMinutes, parseTime } from "./timePicker.utility";
import { TimeColumn } from "./TimeColumn";
import { TimeTrigger } from "./TimeTrigger";

/** Time picker in a popover. The trigger and option rows use touch-sized hit areas below `lg`. */
export const TimePicker = (props: TimePickerProps) => {
  const {
    name,
    label,
    value,
    onChange,
    placeholder = "HH:mm",
    disabled,
    required,
    error,
    message,
    minuteStep = 5,
    direction = "column",
    size = "md",
    className,
  } = props;

  const [isOpen, setIsOpen] = useState(false);

  const parsed = parseTime(value);
  const hours = buildHours();
  const minutes = buildMinutes(minuteStep);

  const selectedHH = parsed?.hh ?? null;
  const selectedMM = parsed?.mm ?? null;

  const handleHourSelect = useCallback(
    (hh: string) => {
      const mm = selectedMM ?? "00";
      onChange(`${hh}:${mm}`);
    },
    [selectedMM, onChange],
  );

  const handleMinuteSelect = useCallback(
    (mm: string) => {
      const hh = selectedHH ?? "00";
      onChange(`${hh}:${mm}`);
    },
    [selectedHH, onChange],
  );

  return (
    <div
      className={classNames("flex", direction === "row" ? "flex-row gap-4" : "flex-col", className)}
    >
      {label && (
        <span
          className={classNames(
            "block text-gray-700",
            direction === "row" ? "flex items-center flex-shrink-0 w-32 text-sm" : "text-xs mb-1",
            size === "md" && direction === "row" && "h-9.5",
            size === "sm" && direction === "row" && "h-8.5",
          )}
        >
          {required && <span className="text-red-500 mr-1">*</span>}
          {label}
        </span>
      )}

      <div className={classNames(direction === "row" && "flex-1")}>
        <Popover
          id={name}
          trigger={
            <TimeTrigger
              name={name}
              value={value}
              placeholder={placeholder}
              disabled={disabled}
              error={error}
              size={size}
            />
          }
          position="bottom-right"
          isOpen={isOpen && !disabled}
          onOpenChange={() => {
            if (!disabled) setIsOpen((prev) => !prev);
          }}
          className="z-100"
          rootClassName={classNames(direction === "row" && "w-full", "!block")}
          triggerClassName={classNames(direction === "row" && "w-full", "!block")}
        >
          <div className="flex w-full divide-x divide-gray-100">
            <TimeColumn
              label="HH"
              items={hours}
              selected={selectedHH}
              onSelect={handleHourSelect}
            />
            <TimeColumn
              label="mm"
              items={minutes}
              selected={selectedMM}
              onSelect={handleMinuteSelect}
            />
          </div>
        </Popover>

        {message && <Caption className="text-slate-600 mt-1">{message}</Caption>}
        {error && <Caption className="text-red-500 mt-1">{error}</Caption>}
      </div>
    </div>
  );
};
