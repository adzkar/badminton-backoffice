import { useCallback, useMemo, useState } from "react";
import classNames from "classnames";
import { Icon } from "@iconify/react";
import { Button } from "@/components/button/Button";
import {
  intlFormatDate,
  getStartOfDay,
  listYears,
  monthsNames,
  shortWeekNames,
} from "@/utils/date";
import type { DateRangePickerProps } from "./types";
import { GeneratedDays } from "./GeneratedDays";
import { Popover } from "@/components/popover/Popover";
import { Select } from "./Select";
import { useIsSmallPhone } from "@/hooks/useScreenSize";
import { Caption } from "@/components/text/Caption";

const year = new Date().getFullYear();

/** Start/end date range picker in a popover; reports `{ startDate, endDate }` through `onDateRangeChange`. */
export const DateRangePicker = (props: DateRangePickerProps) => {
  const {
    onDateRangeChange,
    placeholder,
    className = "",
    maxDate,
    minDate,
    startDate = null,
    endDate = null,
    name,
    isClearable = false,
    disabled,
    error,
    label,
    direction = "row",
    size = "md",
    required = false,
    message,
    success,
    dateClassName,
    showedMonth: showedMonthProps,
    onShowedMonthChange,
  } = props;

  const isSmallPhone = useIsSmallPhone();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedStartDate, setSelectedStartDate] = useState<Date | null>(startDate);
  const [showedMonthState, setShowedMonthState] = useState(startDate ?? new Date());
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);

  const isControlledShowedMonth = showedMonthProps !== undefined;
  const showedMonth = showedMonthProps ?? showedMonthState;

  const handleShowedMonthChange = useCallback(
    (changedValue: Date) => {
      if (isControlledShowedMonth) {
        onShowedMonthChange?.(changedValue);
      } else {
        setShowedMonthState(changedValue);
      }
    },
    [isControlledShowedMonth, onShowedMonthChange],
  );

  const yearOptions = useMemo(() => {
    const minYear = minDate ? minDate.getFullYear() : year - 100;
    const maxYear = maxDate ? maxDate.getFullYear() : year + 100;
    return listYears(minYear, maxYear).map((year) => {
      return {
        label: `${year}`,
        value: year,
      };
    });
  }, [minDate, maxDate]);

  const monthOptions = useMemo(
    () =>
      monthsNames("en").map((monthName, index) => {
        return {
          label: monthName,
          value: index,
        };
      }),
    [],
  );

  const handleDateClick = (date: Date) => {
    if ((minDate && date < minDate) || (maxDate && date > maxDate)) {
      return;
    }

    // If no start date OR already completed range → start new range
    if (!selectedStartDate || endDate) {
      setHoveredDate(null);
      setSelectedStartDate(date);
      onDateRangeChange({ startDate: getStartOfDay(date), endDate: null });
      return;
    }

    // If selecting end date
    if (selectedStartDate) {
      let newStart = selectedStartDate;
      let newEnd = date;

      if (date < selectedStartDate) {
        newStart = date;
        newEnd = selectedStartDate;
      }

      setSelectedStartDate(newStart);

      onDateRangeChange({
        startDate: getStartOfDay(newStart),
        endDate: getStartOfDay(newEnd),
      });
    }
  };

  const navigateMonth = (increment: number) => {
    const newMonth = new Date(showedMonth);
    newMonth.setMonth(newMonth.getMonth() + increment);
    handleShowedMonthChange(newMonth);
  };

  // Navigation guards for month switching based on min/max constraints
  const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
  const prevMonthStart = new Date(showedMonth.getFullYear(), showedMonth.getMonth() - 1, 1);
  const nextMonthStart = new Date(showedMonth.getFullYear(), showedMonth.getMonth() + 1, 1);
  const prevDisabled = !!minDate && prevMonthStart < startOfMonth(minDate);
  const nextDisabled = !!maxDate && nextMonthStart > startOfMonth(maxDate);

  const displayValue = startDate
    ? endDate
      ? `${intlFormatDate(startDate, "en")} → ${intlFormatDate(endDate, "en")}`
      : `${intlFormatDate(startDate, "en")} → `
    : "";

  const placeholderText = placeholder || "Select date";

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
                "input text-left flex items-center",
                error && "border-error",
                success && "border-success",
              )}
              onClick={(e) => {
                e.preventDefault();
                setIsOpen((prev) => !prev);
              }}
            >
              <span
                className={classNames(
                  "flex-1",
                  !displayValue && "text-muted",
                  disabled && "text-secondary",
                  !disabled && displayValue && "text-primary",
                  size === "sm" && "text-xs",
                )}
              >
                {displayValue || placeholderText}
              </span>
              <Icon icon="ri:calendar-line" className="text-md text-tertiary" />
            </button>
          }
          position="bottom-right"
          isOpen={isOpen && !disabled}
          onOpenChange={(value) => {
            if (!disabled) {
              setIsOpen(value);

              // handle close - clear temporary selection state only
              if (selectedStartDate && endDate === null) {
                setSelectedStartDate(null);
                setHoveredDate(null);
                onDateRangeChange({
                  startDate: null,
                  endDate: null,
                });
              }

              // handle close - reset the showed month after closing the date range picker
              if (!value && selectedStartDate) {
                handleShowedMonthChange(selectedStartDate);
              }
            }
          }}
          className="w-60 sm:w-72"
          rootClassName="w-full"
          triggerClassName="w-full"
        >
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
                    onChange={(value) => {
                      const newDate = new Date(showedMonth);
                      newDate.setMonth(value);
                      handleShowedMonthChange(newDate);
                    }}
                    className="grow"
                    value={showedMonth.getMonth()}
                  />
                  <Select
                    options={yearOptions}
                    name={`${name}-year-options`}
                    onChange={(value) => {
                      const newDate = new Date(showedMonth);
                      newDate.setFullYear(value);
                      handleShowedMonthChange(newDate);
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

          <div className="grid grid-cols-7 gap-1 text-center text-xs text-tertiary">
            {shortWeekNames("en").map((day, i) => (
              <div key={i} className="py-1 font-medium">
                {isSmallPhone ? day.slice(0, 2) : day}
              </div>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-2">
            <GeneratedDays
              currentMonth={showedMonth}
              dateRange={{ startDate: selectedStartDate, endDate }}
              handleDateClick={handleDateClick}
              maxDate={maxDate}
              minDate={minDate}
              size={size}
              hoveredDate={hoveredDate}
              setHoveredDate={setHoveredDate}
              dateClassName={dateClassName}
            />
          </div>

          <div className="mt-4 flex justify-end border-t pt-3 gap-x-2 border-default pb-1">
            {isClearable && (
              <Button
                className="!rounded-md cursor-pointer"
                size="small"
                variant="outlined"
                onClick={() => {
                  setSelectedStartDate(null);
                  onDateRangeChange({ startDate: null, endDate: null });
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
              onClick={() => {
                setIsOpen(false);
              }}
              disabled={!selectedStartDate || !endDate}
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
