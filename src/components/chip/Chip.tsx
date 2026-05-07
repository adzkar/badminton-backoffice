import classNames from "classnames";
import type { ChipColorsType, ChipProps, ChipSizeType } from "./type";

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
          <span
            className="i-ri-close-circle-line font-bold cursor-pointer"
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
  red: "bg-red-100/80",
  yellow: "bg-yellow-100",
  blue: "bg-blue-50",
  green: "bg-green-100/70",
  grey: "bg-gray-200/70",
  default: "bg-gray-200/70",
  orange: "bg-orange-100/70",
  indigo: "bg-indigo-100/70",
  pink: "bg-pink-100/70",
};

const fontColorMap: Record<ChipColorsType, string> = {
  red: "text-red-600",
  yellow: "text-yellow-700",
  blue: "text-blue-600",
  green: "text-green-800",
  grey: "text-gray-600",
  default: "text-indigo-700",
  orange: "text-orange-700",
  indigo: "text-indigo-700",
  pink: "text-pink-700",
};

const sizeMap: Record<ChipSizeType, string> = {
  sm: "py-0.5 px-1.5 text-xs",
  md: "py-1 px-2 text-xs",
  lg: "py-1.5 px-3 text-sm",
};
