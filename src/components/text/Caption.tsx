import classNames from "classnames";
import type { TextProps } from "./type";

/** Small helper text under content. */
export function Caption({ children, className, id }: TextProps) {
  return (
    <p id={id} className={classNames("text-gray-800 text-xs leading-5", className)}>
      {children}
    </p>
  );
}
