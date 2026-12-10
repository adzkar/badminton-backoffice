import classNames from "classnames";
import type { TextProps } from "./type";

/** Heading text (see `docs/design-guideline.md`). Accepts heading HTML attributes. */
export function Title({ children, className, ...props }: TextProps) {
  return (
    <h1
      {...props}
      className={classNames(
        "sm:text-2xl text-xl font-semibold text-gray-800 leading-6 sm:leading-8",
        className,
      )}
    >
      {children}
    </h1>
  );
}
