import classNames from "classnames";
import type { TextProps } from "./type";

/** Body text; `size` is `sm`, `md` (default) or `lg`. */
export function Paragraph({ children, className, size = "md", ...props }: TextProps) {
  return (
    <p
      {...props}
      className={classNames(
        "text-gray-800 leading-6",
        size === "md" && "text-sm",
        size === "lg" && "text-base",
        className,
      )}
    >
      {children}
    </p>
  );
}
