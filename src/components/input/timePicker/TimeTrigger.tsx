import classNames from "classnames";
import { memo } from "react";
import { Icon } from "@iconify/react";

interface TimeTriggerProps {
  name: string;
  value: string;
  placeholder: string;
  disabled?: boolean;
  error?: string;
  size?: "sm" | "md";
}

export const TimeTrigger = memo(function TimeTrigger(props: TimeTriggerProps) {
  const { name, disabled, error, size = "md", value, placeholder } = props;

  return (
    <div
      id={`timepicker-${name}`}
      className={classNames(
        "appearance-none flex items-center w-full px-3 py-2 border border-gray-400/65 rounded-md min-h-[38px] max-lg:min-h-touch",
        "transition-colors",
        disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white cursor-pointer",
        error && "border-red-500",
        size === "sm" ? "text-xs" : "text-sm",
      )}
    >
      <span
        className={classNames(
          "flex-1 min-w-0 truncate",
          value ? (disabled ? "text-gray-500" : "text-gray-800") : "text-gray-400",
        )}
      >
        {value || placeholder}
      </span>
      <span className="inline-flex items-center pointer-events-none text-gray-500 ml-1">
        <Icon icon="ri:time-line" className="w-4 h-4" />
      </span>
    </div>
  );
});
