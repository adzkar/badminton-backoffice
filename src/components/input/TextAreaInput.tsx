import classNames from "classnames";
import { useEffect, useRef } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import type { TextAreaInputProps } from "./types";
import { Caption } from "@/components/text/Caption";

/** Multi-line text field; same props pattern as `Input` (`value`, `onChange`, `error`, `label`). `rows`/`maxRows` control height. */
export function TextAreaInput({
  label,
  placeholder,
  name,
  value,
  onChange,
  disabled,
  isLoading,
  autoComplete,
  required,
  message,
  error,
  success,
  direction = "column",
  className,
  rows = 3,
  maxRows,
}: TextAreaInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      const currentHeight = textarea.offsetHeight;
      textarea.style.height = "auto";
      const scrollHeight = textarea.scrollHeight;

      let targetHeight = scrollHeight;

      if (maxRows) {
        const lineHeight = parseInt(getComputedStyle(textarea).lineHeight) || 20;
        const maxHeight = lineHeight * maxRows;
        targetHeight = Math.min(scrollHeight, maxHeight);
      }

      if (targetHeight > currentHeight) {
        textarea.style.height = `${targetHeight}px`;
      } else {
        textarea.style.height = `${currentHeight}px`;
      }
    }
  }, [value, maxRows]);

  return (
    <div className={classNames("flex", direction === "row" ? "flex-row gap-4" : "flex-col")}>
      {label && (
        <label
          htmlFor={name}
          className={classNames(
            "block text-secondary",
            direction === "row"
              ? "flex items-center text-sm flex-shrink-0 w-32 h-9.5"
              : "text-xs mb-1",
          )}
        >
          {required && <span className="text-error mr-1">*</span>}
          {label}
        </label>
      )}
      <div className={direction === "row" ? "flex-1" : ""}>
        <div className="relative flex items-center">
          <textarea
            ref={textareaRef}
            id={name}
            name={name}
            autoComplete={autoComplete}
            required={required}
            value={value}
            onChange={onChange}
            disabled={disabled}
            placeholder={placeholder}
            className={classNames(
              "input textarea min-h-[40px] max-lg:min-h-touch",
              maxRows ? "overflow-y-auto" : "overflow-hidden",
              error && "border-error",
              success && "border-success",
              className,
            )}
            rows={rows}
          />

          {isLoading && (
            <span
              className={classNames(
                "absolute",
                "inline-flex items-center justify-center text-tertiary",
                "bottom-3 right-4",
              )}
            >
              <LoadingAnimation className="w-4 h-4" />
            </span>
          )}
        </div>
        {message && <Caption className="text-secondary mt-1">{message}</Caption>}
        {error && <Caption className="text-error mt-1">{error}</Caption>}
        {success && <Caption className="text-success mt-1">{success}</Caption>}
      </div>
    </div>
  );
}
