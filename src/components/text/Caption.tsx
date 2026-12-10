import classNames from "classnames";
import type { TextProps } from "./type";

/** Small helper text under content. */
export function Caption({ children, className }: TextProps) {
  return <p className={classNames("text-gray-800 text-xs leading-5", className)}>{children}</p>;
}
