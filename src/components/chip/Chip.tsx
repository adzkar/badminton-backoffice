import classNames from "classnames";
import { Icon } from "@iconify/react";
import type { ChipColorsType, ChipProps, ChipSizeType } from "./type";

/**
 * Small pill for a status or tag (match status, tournament status, filters).
 * Pick `color` by meaning (`success`, `warning`, `error`, `info`, ...). Pass `onRemove`
 * together with `value` to make it removable.
 *
 * @example
 * <Chip color="success">Active</Chip>
 */
export const Chip = (props: ChipProps) => {
  const { value, onRemove, color = "default", style, className, children, size = "md" } = props;

  return (
    <div
      className={classNames(
        "inline-block rounded-full cursor-default text-center",
        `${bgColorMap[color]} ${fontColorMap[color]}`,
        sizeMap[size],
        className,
      )}
      style={style}
    >
      <div className="flex justify-between items-center">
        <span
          className={classNames({
            "mr-2": !!onRemove && !!value,
          })}
        >
          {children}
        </span>
        {onRemove && value && (
          <Icon
            icon="ri:close-circle-line"
            className="font-bold cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(value);
            }}
          />
        )}
      </div>
    </div>
  );
};

const bgColorMap: Record<ChipColorsType, string> = {
  success: "bg-[var(--color-success-bg)]",
  warning: "bg-[var(--color-warning-bg)]",
  error: "bg-[var(--color-error-bg)]",
  info: "bg-[var(--color-info-bg)]",
  accent: "bg-[var(--color-accent)]/15",
  neutral: "bg-[var(--color-bg-tertiary)]",
  default: "bg-[var(--color-bg-tertiary)]",
};

const fontColorMap: Record<ChipColorsType, string> = {
  success: "text-[var(--color-success)]",
  warning: "text-[var(--color-warning)]",
  error: "text-[var(--color-error)]",
  info: "text-[var(--color-info)]",
  accent: "text-[var(--color-accent)]",
  neutral: "text-[var(--color-text-secondary)]",
  default: "text-[var(--color-text-secondary)]",
};

const sizeMap: Record<ChipSizeType, string> = {
  sm: "py-0.5 px-1.5 text-xs",
  md: "py-1 px-2 text-xs",
  lg: "py-1.5 px-3 text-sm",
};
