import classNames from "classnames";
import type { ReactNode } from "react";
import type { InitRecordType, TableCardLayout } from "./type";
import { EmptyData } from "../emptyData/EmptyData";
import { LoadingSpinner } from "../loadingAnimation/LoadingSpinner";

interface TableCardListProps<RecordType extends InitRecordType> {
  tableId: string;
  dataSource: RecordType[];
  isLoading: boolean;
  emptyText?: string;
  emptyAction?: ReactNode;
  onRowClick?: (record: RecordType) => void;
  cardLayout: TableCardLayout<RecordType>;
}

const hasRenderableNode = (node: ReactNode) =>
  node !== null && node !== undefined && typeof node !== "boolean";

/**
 * Card layout for `Table` (shown only below `md`, or `lg` when `cardLayout.below` says so).
 * One card per row: title + status chip + overflow menu, key facts, full-width primary action.
 * Primary action and menu slots returning `null`/`false` omit their wrappers for that record.
 * Pitfall: clicks inside the menu and the action do not trigger `onRowClick`.
 */
export const TableCardList = <RecordType extends InitRecordType>(
  props: TableCardListProps<RecordType>,
) => {
  const { tableId, dataSource, isLoading, emptyText, emptyAction, onRowClick, cardLayout } = props;

  const hiddenFrom = cardLayout.below === "lg" ? "lg:hidden" : "md:hidden";

  if (isLoading) {
    return (
      <div className={classNames("flex justify-center my-16", hiddenFrom)}>
        <LoadingSpinner />
      </div>
    );
  }

  if (dataSource.length === 0) {
    return (
      <div className={hiddenFrom}>
        <EmptyData className="py-10" text={emptyText} action={emptyAction} />
      </div>
    );
  }

  return (
    <ul id={`${tableId}-cards`} className={classNames("flex flex-col gap-3", hiddenFrom)}>
      {dataSource.map((record) => {
        const primaryAction = cardLayout.primaryAction?.(record);
        const hasPrimaryAction = hasRenderableNode(primaryAction);
        const menu = cardLayout.menu?.(record);
        const hasMenu = hasRenderableNode(menu);

        return (
          <li
            key={record.key}
            className={classNames("rounded-md border border-stone-200 bg-white p-4 text-sm", {
              "cursor-pointer active:bg-stone-50": !!onRowClick,
            })}
            onClick={() => onRowClick?.(record)}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1 font-medium text-stone-900 break-words">
                {cardLayout.title(record)}
              </div>
              {cardLayout.status && <div className="shrink-0">{cardLayout.status(record)}</div>}
              {hasMenu && (
                <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                  {menu}
                </div>
              )}
            </div>
            {!!cardLayout.facts?.length && (
              <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
                {cardLayout.facts.map((fact, index) => (
                  <div key={`${fact.label}-${index}`} className="contents">
                    <dt className="text-stone-500">{fact.label}</dt>
                    <dd className="text-stone-900 text-right wrap-anywhere">
                      {fact.render(record)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {hasPrimaryAction && (
              <div className="mt-4 [&>*]:w-full" onClick={(e) => e.stopPropagation()}>
                {primaryAction}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
};
