import { type JSX } from "react";

export interface DataListItem<RecordType> {
  /** Label shown on the left */
  label: string | JSX.Element;
  /** Access value from record */
  fnDataIndex?: (record: RecordType) => string | number | boolean | null;
  /** Custom render for complex UI */
  render?: (record: RecordType) => JSX.Element | string | number;
  /** Optional class for value cell */
  className?: string;
  /** When provided, item is only rendered if this returns true for the given record */
  visible?: (record: RecordType) => boolean;
}

export interface DataListProps<RecordType> {
  /** data list items */
  items: DataListItem<RecordType>[];
  /** record */
  data: RecordType;
  /** optional css className */
  className?: string;
}
