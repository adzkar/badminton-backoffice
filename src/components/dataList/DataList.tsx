import { DataListItem } from "./Item";
import { DataListLabel } from "./Label";
import { DataListRoot } from "./Root";
import type { DataListProps } from "./type";
import { DataListValue } from "./Value";

/**
 * Read-only label/value list for one record. Used by the `Detail*` dialogs.
 * Each item reads its value with `fnDataIndex` or renders custom UI with `render`;
 * `visible` hides an item for some records.
 *
 * @example
 * <DataList
 *   data={court}
 *   items={[{ label: "Name", fnDataIndex: (c) => c.name }]}
 * />
 */
export const DataList = <RecordType,>(props: DataListProps<RecordType>) => {
  const { data, items = [], className } = props;

  return (
    <DataListRoot className={className}>
      {items.map((item, index) => {
        if (item.visible && !item.visible(data)) return null;

        return (
          <DataListItem key={index}>
            <DataListLabel>{item.label}</DataListLabel>
            <DataListValue>
              {item.render ? item.render(data) : (item.fnDataIndex?.(data) ?? "-")}
            </DataListValue>
          </DataListItem>
        );
      })}
    </DataListRoot>
  );
};
