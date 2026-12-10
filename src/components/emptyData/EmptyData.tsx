import classNames from "classnames";
import { Icon } from "@iconify/react";

interface EmptyDataProps {
  text?: string;
  className?: string;
}

/**
 * Centered empty state (icon + text) for a list with no rows. `text` defaults to "No data yet".
 */
export const EmptyData = (props: EmptyDataProps) => {
  const { text, className } = props;

  return (
    <div className={classNames("mt-8", className)}>
      <div className="flex flex-col items-center gap-4">
        <Icon icon="ri:inbox-line" className="text-6xl text-gray-400" />
        <p className="text-gray-800 text-base text-center">{text ?? "No data yet"}</p>
      </div>
    </div>
  );
};
