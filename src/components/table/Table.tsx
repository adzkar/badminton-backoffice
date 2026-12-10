import classNames from "classnames";
import type { InitRecordType, TableProps } from "./type";
import { TableHeader } from "./TableHeader";
import { TableBody } from "./TableBody";
import { Pagination } from "../pagination/Pagination";

/**
 * Generic data table used by every list page. Each record needs a `key`; build `dataSource`
 * with `dataSourceFormatter` (`src/utils/table.ts`). Describe columns with `columns`
 * (`fnDataIndex` for the value, `render` for custom cells, `sort`/`onChangeSort` for sorting).
 * Optional: `pagination`, `onRowClick`, `expandable` rows and an inline `editableRow`.
 * It scrolls horizontally on narrow screens (no card layout yet).
 *
 * @example
 * <Table
 *   tableId="courts"
 *   columns={[{ label: "Name", fnDataIndex: (c) => c.name }]}
 *   dataSource={dataSourceFormatter(courts, "id")}
 *   isLoading={isLoading}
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
    expandable,
    editableRow,
    tableRef,
  } = props;

  return (
    <div ref={tableRef}>
      <div className="max-w-full w-full overflow-x-auto">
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
