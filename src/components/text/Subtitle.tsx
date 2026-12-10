import classNames from "classnames";
import type { TextProps } from "./type";

/** Secondary heading, e.g. a dialog title. */
export function Subtitle({ children, className, ...props }: TextProps) {
  return (
    <h3
      {...props}
      className={classNames("text-base font-medium text-gray-800 leading-7", className)}
    >
      {children}
    </h3>
  );
}
