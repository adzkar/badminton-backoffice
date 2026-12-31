import classNames from "classnames";
import type { InitRecordType, TableProps } from "./type";
import { TableHeader } from "./TableHeader";
import { TableBody } from "./TableBody";
import { TableCardList } from "./TableCardList";
import { Pagination } from "../pagination/Pagination";

/**
 * Generic data table used by every list page. Each record needs a `key`; build `dataSource`
 * with `dataSourceFormatter` (`src/utils/table.ts`). Describe columns with `columns`
 * (`fnDataIndex` for the value, `render` for custom cells, `sort`/`onChangeSort` for sorting).
 * Optional: `pagination`, `onRowClick`, `expandable` rows, an inline `editableRow` and an
 * `emptyAction` rendered under `emptyText` when the list is empty.
 * It scrolls horizontally on narrow screens unless you pass `cardLayout`: then rows render as
 * stacked cards below `md`, or `lg` with `cardLayout.below` (title, status chip, key facts, full-width primary action, overflow
 * menu) and the table is hidden there. `primaryAction` and `menu` may return `null`/`false`
 * per record to omit their wrappers. `cardLayout` is opt-in; column sorting controls,
 * `expandable` and `editableRow` are not rendered in card mode.
 *
 * @example
 * <Table
 *   tableId="courts"
 *   columns={[{ label: "Name", fnDataIndex: (c) => c.name }]}
 *   dataSource={dataSourceFormatter(courts, "id")}
 *   isLoading={isLoading}
 * />
 *
 * @example Card layout on phones
 * <Table
 *   tableId="matches"
 *   columns={columns}
 *   dataSource={dataSourceFormatter(matches, "id")}
 *   cardLayout={{
 *     title: (m) => m.name,
 *     status: (m) => <Chip color="info">{m.status}</Chip>,
 *     facts: [{ label: "Court", render: (m) => m.court }],
 *     primaryAction: (m) => <Button className="w-full">Start</Button>,
 *     menu: (m) => <MatchMenu match={m} />,
 *   }}
 * />
 */
export const Table = <RecordType extends InitRecordType>(props: TableProps<RecordType>) => {
  const {
    columns = [],
    dataSource = [],
    tableId,
    isLoading = false,
    className,
    pagination,
    onRowClick,
    size = "middle",
    emptyText,
    emptyAction,
    expandable,
    editableRow,
    tableRef,
    cardLayout,
  } = props;

  return (
    <div ref={tableRef}>
      {cardLayout && (
        <TableCardList
          tableId={tableId}
          dataSource={dataSource}
          isLoading={isLoading}
          emptyText={emptyText}
          emptyAction={emptyAction}
          onRowClick={onRowClick}
          cardLayout={cardLayout}
        />
      )}
      <div
        className={classNames("max-w-full w-full overflow-x-auto", {
          "hidden md:block": !!cardLayout && cardLayout.below !== "lg",
          "hidden lg:block": cardLayout?.below === "lg",
        })}
      >
        <table
          className={classNames("w-full table-auto border-spacing-0 border-separate", className)}
          border={0}
        >
          <TableHeader
            columns={columns}
            tableId={tableId}
            size={size}
            hasExpandable={!!expandable}
          />
          <TableBody
            columns={columns}
            dataSource={dataSource}
            tableId={tableId}
            isLoading={isLoading}
            onRowClick={onRowClick}
            emptyText={emptyText}
            emptyAction={emptyAction}
            size={size}
            expandable={expandable}
            editableRow={editableRow}
          />
        </table>
      </div>
      {!!pagination && (
        <Pagination {...pagination} name={`${tableId}-pagination`} className="mt-4" />
      )}
    </div>
  );
};
