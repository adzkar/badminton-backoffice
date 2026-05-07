import classNames from "classnames";
import type { HTMLAttributes } from "react";

export function Skeleton({ className, ...restProps }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...restProps}
      aria-hidden
      className={classNames("animate-pulse rounded-sm bg-gray-100", className)}
    />
  );
}
