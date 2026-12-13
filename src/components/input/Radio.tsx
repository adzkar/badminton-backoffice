import classNames from "classnames";
import { forwardRef } from "react";
import { Icon } from "@iconify/react";
import { Paragraph } from "@/components/text/Paragraph";
import { Tooltip } from "@/components/tooltip/Tooltip";
import type { RadioProps } from "./types";

/**
 * Radio group. Controlled: pass `value`, `options` (`RadioOption[]`, each may have a `tooltip`)
 * and `onChange(optionValue)`. Below `lg`, each compact visual circle gets a transparent
 * touch-sized hit area.
 */
const Radio = forwardRef<HTMLDivElement, RadioProps>((props, forwardedRef) => {
  const {
    name,
    label,
    value,
    options,
    onChange,
    disabled,
    className,
    direction = "column",
    optionDirection = "row",
    required,
  } = props;

  const handleChange = (optionValue: string) => {
    if (!disabled) {
      onChange(optionValue);
    }
  };

  return (
    <div
      className={classNames(
        "flex w-full",
        direction === "row" ? "flex-row gap-4" : "flex-col",
        className,
      )}
      ref={forwardedRef}
    >
      {label && (
        <label
          className={classNames(
            "block text-gray-700",
            direction === "row" ? "flex items-center flex-shrink-0 w-32 text-sm" : "mb-2 text-xs",
          )}
        >
          {required && <span className="text-red-500 mr-1">*</span>}
          {label}
        </label>
      )}
      <div
        className={classNames(
          "flex",
          optionDirection === "column" ? "flex-col gap-1" : "flex-row gap-4",
          direction === "row" ? "flex-1" : "",
        )}
      >
        {options.map((option) => (
          <span
            key={option.value}
            className={classNames(
              "flex items-center gap-2 max-lg:min-h-touch",
              option.disabled && "opacity-50",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              disabled={disabled || option.disabled}
              onChange={() => handleChange(option.value)}
              className="hidden"
            />
            <span
              className={classNames(
                "relative w-4 h-4 rounded-full border flex items-center justify-center transition-colors flex-shrink-0 cursor-pointer max-lg:touch-hit-area",
                !(disabled || option.disabled) && value === option.value && "border-indigo-600",
                !(disabled || option.disabled) &&
                  value !== option.value &&
                  "border-gray-300 bg-white",
                (disabled || option.disabled) && "bg-gray-50 border-gray-200 cursor-not-allowed",
              )}
              onClick={() => handleChange(option.value)}
            >
              {value === option.value && (
                <span
                  className={classNames(
                    "w-2 h-2 rounded-full",
                    disabled || option.disabled ? "bg-gray-400" : "bg-indigo-600",
                  )}
                />
              )}
            </span>
            {option.label &&
              (option.tooltip ? (
                <Tooltip id={`radio-tooltip-${option.value}`} content={option.tooltip}>
                  <div
                    className={classNames(
                      "flex items-center gap-1",
                      disabled || option.disabled
                        ? "text-gray-400 cursor-not-allowed"
                        : "cursor-pointer",
                    )}
                    onClick={() => handleChange(option.value)}
                  >
                    <Paragraph>{option.label}</Paragraph>
                    <Icon icon="ri:information-line" className="w-4 h-4 text-gray-500" />
                  </div>
                </Tooltip>
              ) : (
                <Paragraph
                  className={classNames(
                    disabled || option.disabled
                      ? "text-gray-400 cursor-not-allowed"
                      : "cursor-pointer",
                  )}
                  onClick={() => handleChange(option.value)}
                >
                  {option.label}
                </Paragraph>
              ))}
          </span>
        ))}
      </div>
    </div>
  );
});

Radio.displayName = "Radio";

export { Radio };
export type { RadioProps };
