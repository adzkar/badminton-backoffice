import classNames from "classnames";
import { useEffect, useRef } from "react";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import type { TextAreaInputProps } from "./types";
import { Caption } from "@/components/text/Caption";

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
            "block text-gray-700",
            direction === "row"
              ? "flex items-center text-sm flex-shrink-0 w-32 h-9.5"
              : "text-xs mb-1",
          )}
        >
          {required && <span className="text-red-500 mr-1">*</span>}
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
              "appearance-none block w-full px-3 py-2 border border-gray-400/65 rounded-md placeholder-gray-400 focus-nd-border-primary text-sm text-gray-800 min-h-[40px]",
              maxRows ? "overflow-y-auto" : "overflow-hidden",
              disabled ? "bg-gray-100 cursor-not-allowed text-gray-400" : "bg-white",
              error && "border-red-500",
              success && "border-green-600",
              className,
            )}
            rows={rows}
          />

          {isLoading && (
            <span
              className={classNames(
                "absolute",
                "inline-flex items-center justify-center text-gray-500",
                "bottom-3 right-4",
              )}
            >
              <LoadingAnimation className="w-4 h-4" />
            </span>
          )}
        </div>
        {message && <Caption className="text-slate-600 mt-1">{message}</Caption>}
        {error && <Caption className="text-red-500 mt-1">{error}</Caption>}
        {success && <Caption className="text-green-700 mt-1">{success}</Caption>}
      </div>
    </div>
  );
}
