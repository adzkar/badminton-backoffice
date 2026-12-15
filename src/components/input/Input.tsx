import classNames from "classnames";
import { forwardRef } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import type { InputProps } from "./types";
import { Caption } from "@/components/text/Caption";

/**
 * Text field with label, validation message and optional prefix/suffix icons. Controlled:
 * pass `value` and `onChange` (receives the change event). Show validation text with `error`
 * (typically from `FormValidator`), helper text with `message`; they get the ids `<name>-error` and
 * `<name>-message` for `aria-describedby`. Wraps a native `<input>`; the
 * ref is forwarded. Pass `inputMode="numeric"` for score-like fields so phones show the number pad. `PasswordInput` and `SearchInput` build on it.
 * Clickable prefix/suffix icons expand to the touch target below `lg` without enlarging the visible icon.
 *
 * @example
 * <Input name="name" label="Name" value={value} onChange={(e) => setValue(e.target.value)} error={error} />
 */
const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    placeholder,
    name,
    type,
    inputMode,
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
    inputAttributes,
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
            "block text-secondary",
            direction === "row"
              ? "flex items-center flex-shrink-0 w-32 text-sm h-9.5"
              : "text-xs mb-1",
          )}
        >
          {required && <span className="text-error mr-1">*</span>}
          {label}
        </label>
      )}
      <div className={direction === "row" ? "flex-1" : ""}>
        <div className="relative flex items-center">
          <input
            {...inputAttributes}
            ref={ref}
            id={name}
            name={name}
            type={type}
            inputMode={inputMode}
            autoComplete={autoComplete}
            required={required}
            value={value}
            onChange={onChange}
            onClick={onClick}
            disabled={disabled}
            placeholder={placeholder}
            className={classNames(
              "input",
              suffixIcon || isLoading ? "pr-10" : "",
              suffixIcon && isLoading ? "pr-16" : "",
              prefixIcon ? "!pl-9" : "",
              error && "border-error",
              success && "border-success",
              className,
            )}
            step={step}
          />

          {prefixIcon && (
            <span
              onClick={disabled ? undefined : onPrefixIconClick}
              className={classNames(
                "absolute left-3 inline-flex items-center justify-center text-tertiary max-lg:touch-hit-area",
                disabled || !onPrefixIconClick
                  ? "cursor-not-allowed pointer-events-none text-muted"
                  : "cursor-pointer hover:text-secondary",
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
                "inline-flex items-center justify-center text-tertiary",
              )}
            >
              <LoadingAnimation className="w-4 h-4" />
            </span>
          )}
          {suffixIcon && (
            <span
              onClick={disabled ? undefined : onSuffixIconClick}
              className={classNames(
                "absolute right-4 inline-flex items-center justify-center text-tertiary max-lg:touch-hit-area",
                disabled || !onSuffixIconClick
                  ? "cursor-not-allowed pointer-events-none text-muted"
                  : "cursor-pointer hover:text-secondary",
              )}
            >
              {suffixIcon}
            </span>
          )}
        </div>
        {message && (
          <Caption id={`${name}-message`} className="text-secondary mt-1">
            {message}
          </Caption>
        )}
        {error && (
          <Caption id={`${name}-error`} className="text-error mt-1">
            {error}
          </Caption>
        )}
        {success && <Caption className="text-success mt-1">{success}</Caption>}
      </div>
    </div>
  );
});

export { Input };
