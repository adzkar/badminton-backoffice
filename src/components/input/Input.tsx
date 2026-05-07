import classNames from "classnames";
import { forwardRef } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import type { InputProps } from "./types";
import { Caption } from "@/components/text/Caption";

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    placeholder,
    name,
    type,
    value,
    onChange,
    onClick,
    disabled,
    isLoading,
    autoComplete,
    required,
    message,
    error,
    success,
    prefixIcon,
    suffixIcon,
    onSuffixIconClick,
    onPrefixIconClick,
    direction = "column",
    className,
    wrapperClassName,
    step,
  },
  ref,
) {
  return (
    <div
      className={classNames(
        "flex",
        wrapperClassName,
        direction === "row" ? "flex-row gap-4" : "flex-col",
      )}
    >
      {label && (
        <label
          htmlFor={name}
          className={classNames(
            "block text-gray-700",
            direction === "row"
              ? "flex items-center flex-shrink-0 w-32 text-sm h-9.5"
              : "text-xs mb-1",
          )}
        >
          {required && <span className="text-red-500 mr-1">*</span>}
          {label}
        </label>
      )}
      <div className={direction === "row" ? "flex-1" : ""}>
        <div className="relative flex items-center">
          <input
            ref={ref}
            id={name}
            name={name}
            type={type}
            autoComplete={autoComplete}
            required={required}
            value={value}
            onChange={onChange}
            onClick={onClick}
            disabled={disabled}
            placeholder={placeholder}
            className={classNames(
              "appearance-none block w-full px-3 py-2 border border-gray-400/65 rounded-md placeholder-gray-400 focus-nd-border-primary text-sm",
              disabled ? "bg-gray-100 cursor-not-allowed text-gray-700" : "bg-white text-gray-800",
              suffixIcon || isLoading ? "pr-10" : "",
              suffixIcon && isLoading ? "pr-16" : "",
              prefixIcon ? "pl-9" : "",
              error && "border-red-500",
              success && "border-green-600",
              className,
            )}
            step={step}
          />

          {prefixIcon && (
            <span
              onClick={disabled ? undefined : onPrefixIconClick}
              className={classNames(
                "absolute left-3 inline-flex items-center text-gray-500",
                disabled || !onPrefixIconClick
                  ? "cursor-not-allowed pointer-events-none text-gray-400"
                  : "cursor-pointer",
              )}
            >
              {prefixIcon}
            </span>
          )}

          {isLoading && (
            <span
              className={classNames(
                "absolute",
                suffixIcon ? "right-10" : "right-4",
                "inline-flex items-center justify-center text-gray-500",
              )}
            >
              <LoadingAnimation className="w-4 h-4" />
            </span>
          )}
          {suffixIcon && (
            <span
              onClick={disabled ? undefined : onSuffixIconClick}
              className={classNames(
                "absolute right-4 inline-flex items-center text-gray-500",
                disabled || !onSuffixIconClick
                  ? "cursor-not-allowed pointer-events-none text-gray-400"
                  : "cursor-pointer",
              )}
            >
              {suffixIcon}
            </span>
          )}
        </div>
        {message && <Caption className="text-slate-600 mt-1">{message}</Caption>}
        {error && <Caption className="text-red-500 mt-1">{error}</Caption>}
        {success && <Caption className="text-green-700 mt-1">{success}</Caption>}
      </div>
    </div>
  );
});

export { Input };
