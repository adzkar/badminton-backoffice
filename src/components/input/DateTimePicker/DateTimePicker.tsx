import classNames from "classnames";
import { useCallback, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { listYears, mergeDateAndTime, monthsNames, shortWeekNames } from "@/utils/date";
import { Select } from "../Select";
import type { DateTimePickerProps } from "../types";
import { GeneratedDays } from "../GeneratedDays";
import { Popover } from "@/components/popover/Popover";
import { Button } from "@/components/button/Button";
import { Caption } from "@/components/text/Caption";
import { useIsSmallPhone } from "@/hooks/useScreenSize";
import {
  buildHours,
  buildMinutes,
  extractTime,
  formatDateTimeDisplay,
} from "./dateTimePicker.utility";
import { DateTimePickerTimeColumn } from "./DateTimePickerTimeColumn";

const year = new Date().getFullYear();

export const DateTimePicker = (props: DateTimePickerProps) => {
  const {
    className,
    triggerClassName,
    placeholder,
    onChange,
    minDate,
    maxDate,
    name,
    value,
    disabled,
    error,
    isClearable = false,
    label,
    direction = "row",
    size = "md",
    required = false,
    message,
    success,
    prefixIcon,
    suffixIcon,
    minuteStep = 5,
  } = props;

  const isSmallPhone = useIsSmallPhone();

  const [isOpen, setIsOpen] = useState(false);
  const [showedMonthState, setShowedMonthState] = useState(value ?? new Date());

  const showedMonth = showedMonthState;

  const yearOptions = useMemo(() => {
    const minYear = minDate ? minDate.getFullYear() : year - 100;
    const maxYear = maxDate ? maxDate.getFullYear() : year + 100;
    return listYears(minYear, maxYear).map((y) => ({
      label: `${y}`,
      value: y,
    }));
  }, [minDate, maxDate]);

  const monthOptions = useMemo(() => {
    const monthNames = monthsNames("en");
    const maxMonth = (() => {
      if (maxDate && year === showedMonth?.getFullYear()) {
        return (maxDate?.getMonth() ?? 0) + 1;
      }
      return monthNames.length;
    })();
    return monthNames.slice(0, maxMonth).map((monthName, index) => ({
      label: monthName,
      value: index,
    }));
  }, [maxDate, showedMonth]);

  const hours = useMemo(() => buildHours(), []);
  const minutes = useMemo(() => buildMinutes(minuteStep), [minuteStep]);

  const parsed = extractTime(value);
  const selectedHH = parsed?.hh ?? null;
  const selectedMM = parsed?.mm ?? null;

  const displayValue = useMemo(() => formatDateTimeDisplay(value), [value]);

  const navigateMonth = (increment: number) => {
    const newMonth = new Date(showedMonth);
    newMonth.setMonth(newMonth.getMonth() + increment);
    setShowedMonthState(newMonth);
  };

  const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
  const prevMonthStart = new Date(showedMonth.getFullYear(), showedMonth.getMonth() - 1, 1);
  const nextMonthStart = new Date(showedMonth.getFullYear(), showedMonth.getMonth() + 1, 1);
  const prevDisabled = !!minDate && prevMonthStart < startOfMonth(minDate);
  const nextDisabled = !!maxDate && nextMonthStart > startOfMonth(maxDate);

  const handleDateClick = useCallback(
    (date: Date) => {
      if ((minDate && date < minDate) || (maxDate && date > maxDate)) return;
      const hh = selectedHH ?? "00";
      const mm = selectedMM ?? "00";
      onChange(mergeDateAndTime(date, `${hh}:${mm}`));
    },
    [minDate, maxDate, selectedHH, selectedMM, onChange],
  );

  const handleHourSelect = useCallback(
    (hh: string) => {
      const base = value ?? new Date();
      const mm = selectedMM ?? "00";
      onChange(mergeDateAndTime(base, `${hh}:${mm}`));
    },
    [value, selectedMM, onChange],
  );

  const handleMinuteSelect = useCallback(
    (mm: string) => {
      const base = value ?? new Date();
      const hh = selectedHH ?? "00";
      onChange(mergeDateAndTime(base, `${hh}:${mm}`));
    },
    [value, selectedHH, onChange],
  );

  const placeholderText = placeholder || "Choose Date & Time";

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
      <div className={classNames(direction === "row" ? "flex-1" : "")}>
        <Popover
          id={name}
          trigger={
            <button
              type="button"
              disabled={disabled}
              className={classNames(
                "input text-left justify-between flex items-center",
                error && "border-error",
                success && "border-success",
                triggerClassName,
              )}
              onClick={(e) => {
                e.preventDefault();
                setIsOpen((prev) => !prev);
              }}
            >
              <div className="flex items-center gap-1">
                {prefixIcon}
                <span
                  className={classNames(
                    !displayValue && "text-muted",
                    disabled && "text-secondary",
                    !disabled && displayValue && "text-primary",
                    size === "sm" && "text-xs",
                  )}
                >
                  {displayValue || placeholderText}
                </span>
              </div>
              {suffixIcon || (
                <Icon icon="ri:calendar-schedule-line" className="text-md text-tertiary" />
              )}
            </button>
          }
          position="bottom-right"
          isOpen={isOpen}
          onOpenChange={(isOpenValue) => {
            setIsOpen(isOpenValue);
            if (!isOpenValue && value) {
              setShowedMonthState(value);
            }
          }}
          className="w-80 sm:w-96"
          rootClassName="w-full"
          triggerClassName="w-full"
        >
          {/* Month navigation header */}
          <div className="mb-4 flex items-center justify-between gap-2">
            <div
              onClick={() => {
                if (!prevDisabled) navigateMonth(-1);
              }}
              className={classNames(
                "rounded-full p-1",
                prevDisabled
                  ? "text-muted cursor-not-allowed"
                  : "text-tertiary hover:bg-tertiary cursor-pointer",
              )}
            >
              <Icon icon="ri:arrow-left-s-line" className="text-xl" />
            </div>

            {isSmallPhone || size === "sm" ? (
              <div className="text-sm text-secondary text-center">
                {showedMonth.toLocaleString("default", {
                  month: "long",
                  year: "numeric",
                })}
              </div>
            ) : (
              <div className="text-secondary flex-1">
                <div className="flex items-center justify-center gap-2">
                  <Select
                    options={monthOptions}
                    name={`${name}-month-options`}
                    onChange={(v) => {
                      const newDate = new Date(showedMonth);
                      newDate.setMonth(v);
                      if (minDate && newDate < minDate) {
                        newDate.setMonth(newDate.getMonth());
                      }
                      setShowedMonthState(newDate);
                    }}
                    className="grow"
                    value={showedMonth.getMonth()}
                  />
                  <Select
                    options={yearOptions}
                    name={`${name}-year-options`}
                    onChange={(v) => {
                      const newDate = new Date(showedMonth);
                      newDate.setFullYear(v);
                      if (maxDate && newDate > maxDate) {
                        newDate.setMonth(maxDate.getMonth());
                      }
                      setShowedMonthState(newDate);
                    }}
                    value={showedMonth.getFullYear()}
                  />
                </div>
              </div>
            )}

            <div
              onClick={() => {
                if (!nextDisabled) navigateMonth(1);
              }}
              className={classNames(
                "rounded-full p-1",
                nextDisabled
                  ? "text-muted cursor-not-allowed"
                  : "text-tertiary hover:bg-tertiary cursor-pointer",
              )}
            >
              <Icon icon="ri:arrow-right-s-line" className="text-xl" />
            </div>
          </div>

          {/* Calendar + Time side by side */}
          <div className="flex gap-3 items-stretch">
            {/* Calendar days */}
            <div className="flex-1">
              {/* Week day headers */}
              <div className="grid grid-cols-7 gap-1 text-center text-xs text-tertiary">
                {shortWeekNames("en").map((day, i) => (
                  <div key={i} className="py-1 font-medium">
                    {isSmallPhone ? day.slice(0, 2) : day}
                  </div>
                ))}
              </div>
              <div className="mt-2 grid grid-cols-7 gap-2 pb-2">
                <GeneratedDays
                  currentMonth={showedMonth}
                  handleDateClick={handleDateClick}
                  maxDate={maxDate}
                  minDate={minDate}
                  dateRange={{ startDate: value, endDate: null }}
                  size={size}
                />
              </div>
            </div>

            {/* Time picker section */}
            <div className="border-l border-default pl-3 flex flex-col overflow-hidden">
              <div className="flex items-center gap-1 mb-2 mt-2 flex-shrink-0">
                <Icon icon="ri:time-line" className="text-sm text-tertiary" />
                <span className="text-xs text-tertiary font-medium">Time</span>
              </div>
              <div className="flex min-h-0 flex-1 divide-x divide-default rounded-md overflow-hidden max-h-50">
                <DateTimePickerTimeColumn
                  label="HH"
                  items={hours}
                  selected={selectedHH}
                  onSelect={handleHourSelect}
                />
                <DateTimePickerTimeColumn
                  label="mm"
                  items={minutes}
                  selected={selectedMM}
                  onSelect={handleMinuteSelect}
                />
              </div>
            </div>
          </div>

          {/* Footer actions */}
          <div className="mt-4 flex justify-end border-t pt-3 gap-x-2 border-default pb-1">
            {isClearable && (
              <Button
                className="!rounded-md cursor-pointer"
                size="small"
                variant="outlined"
                onClick={() => {
                  onChange(null);
                  setIsOpen(false);
                }}
              >
                Clear
              </Button>
            )}
            <Button
              className="!rounded-md cursor-pointer"
              size="small"
              variant="filled"
              onClick={() => setIsOpen(false)}
              disabled={!value}
            >
              Save
            </Button>
          </div>
        </Popover>

        {message && <Caption className="text-secondary mt-1">{message}</Caption>}
        {error && <Caption className="text-error mt-1">{error}</Caption>}
        {success && <Caption className="text-success mt-1">{success}</Caption>}
      </div>
    </div>
  );
};
