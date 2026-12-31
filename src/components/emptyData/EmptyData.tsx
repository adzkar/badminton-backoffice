import type { ReactNode } from "react";
import classNames from "classnames";
import { Icon } from "@iconify/react";
import { useMessages } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";

interface EmptyDataProps {
  text?: string;
  className?: string;
  /** Next step under the text. `Table` mounts it in both its card and table trees, so no DOM ids. */
  action?: ReactNode;
}

/**
 * Centered empty state (icon + text, optional next-step action) for a list with no rows.
 * `text` defaults to the current locale's `common.noData` message. `Table` mounts `action`
 * in both its card and table trees, so the node must not contain DOM ids.
 *
 * @example
 * <EmptyData text="No courts yet." action={<Button>New Court</Button>} />
 */
export const EmptyData = (props: EmptyDataProps) => {
  const { text, className, action } = props;
  const t = useMessages(common);

  return (
    <div className={classNames("mt-8", className)}>
      <div className="flex flex-col items-center gap-4">
        <Icon icon="ri:inbox-line" className="text-6xl text-gray-400" />
        <p className="text-gray-800 text-base text-center">{text ?? t.noData}</p>
        {action}
      </div>
    </div>
  );
};
