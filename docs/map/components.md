<!-- Map of the codebase. Tables were extracted from the code (imports, exports, hooks, endpoints); descriptions were written by hand. Verified at commit 9d281bd. If code and map disagree, the code wins: fix the map in the same PR. -->

# Component map

Shared UI lives in `src/components/<name>/` (layout rules: `docs/COMPONENT_STRUCTURE.md`; visual rules: `docs/design-guideline.md`). Import the component file directly (`@/components/button/Button`) unless the folder has an `index.ts` (`alert`, `dialog`). Prefer these over raw HTML elements. Use Tailwind v4 classes and the design tokens (`var(--color-*)`), icons via `@iconify/react` (`ri:` set).

| Folder | Exports (files) | What it is | Use it when | Files importing it | Used by |
| --- | --- | --- | --- | --- | --- |
| `alert` | `Alert` | Toast-style notifications. `AlertProvider` (mounted once at the app root) + `useAlertContext`. Auto-dismisses after 4 s; `duration: null` stays until dismissed, `action` adds a button. | After a mutation, to tell the admin it worked or failed. In features call the `useAlert()` hook from `src/hooks/useAlert.ts`, not the context directly. | 0 | - |
| `button` | `Button` | Button with `variant` (filled/outlined/text), `color` (primary/danger/other), `size`, `isLoading`, optional `icon`. | Every clickable action. Use `color="danger"` for destructive actions and `isLoading` while a mutation is pending. | 57 | billing, communities, components/input, components/layout, courts, dashboard, groups, login, matches, phases, player-pairs, players, rounds, second-place-rankings, tournaments, transactions, users |
| `chip` | `Chip` | Small status/label pill with `color` (success/warning/error/info/accent/neutral) and optional `onRemove`. | Statuses (match status, tournament status) and removable filter tags. | 23 | components/input, dashboard, group-standings, matches, phases, player-pairs, players, second-place-rankings, tournaments, users |
| `dataList` | `DataList`, `Item`, `Label`, `Root`, `Value` | Label/value detail list driven by an `items` config and a `data` record. Parts: `DataListRoot/Item/Label/Value`. | Read-only detail views (the `Detail*` dialogs in features). | 16 | communities, courts, phases, player-pairs, players, rounds, tournaments, users |
| `dialog` | `Dialog` | Portal modal with focus containment and restoration. Escape follows outside dismissal rules. Props: `isOpen`, `onClose`, `title`, `children`, `disableClickOutside`, `disableClose`. `disableClose` blocks the close button, Escape and outside clicks; use it for mutation confirmations that may close only on success. Capped at `100vw - 2rem`; below `md` it fills that width and ignores caller `min-w-*`/`w-*`. | Every create/update/delete/detail form and confirmation. Closing is animated (150 ms): `onClose` fires after the exit animation. | 49 | communities, courts, groups, matches, phases, player-pairs, players, rounds, select-tournament, tournaments, transactions, users |
| `emptyData` | `EmptyData` | Centered empty state with icon and text (`text`, default "No data yet") and an optional next-step `action` (`Table` passes it as `emptyAction`). | When a list has zero rows. | 3 | components/table, matches |
| `form` | `FormValidator`, `PasswordFormValidator` | `FormValidator` renders field errors from a TanStack Form field + a rule key (`required`, `minLength`, ...); `PasswordFormValidator` shows password-rule hints. | Inside `form.Field` children together with `validator()` from `src/utils/form.ts`. Rules needing options (e.g. `minLength`) must receive them via both `validator(..., { minLength })` and `options`. | 11 | communities, courts, groups, login, matches, phases, player-pairs, players, rounds, tournaments, users |
| `input` | `Checkbox`, `DatePicker`, `DateRangePicker`, `GeneratedDays`, `Input`, `InputNumber`, `MultipleSelect`, `PasswordInput`, `Radio`, `SearchInput`, `SegmentedControl`, `Select`, `Switch`, `TextAreaInput`, `types` | Form controls: `Input`, `InputNumber`, `PasswordInput`, `SearchInput`, `TextAreaInput`, `Select`, `MultipleSelect`, `Checkbox`, `Radio`, `Switch`, `SegmentedControl`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `TimePicker`, `GeneratedDays`. Use arrows and Enter in searchable and plain `Select` lists. `PasswordInput` (login, user form) owns `type` and the suffix icon: keyboard-accessible show/hide button; pass `autoComplete="new-password"` on create forms. Shared prop types in `input/types.tsx`. | All forms. Controlled components: pass `value` and `onChange`; `error` shows a message; `Select`/`MultipleSelect` take `SelectOption[]`. | 75 | billing, communities, components/form, components/layout, components/pagination, courts, groups, login, matches, phases, player-pairs, players, rounds, select-tournament, tournaments, transactions, users |
| `lastUpdated` | `LastUpdated` | Fixed-size "Last updated: 2 minutes ago" / `at HH:mm:ss` status line from the oldest `dataUpdatedAt` of the mounted queries in `queryKeys`; warning colour and "Connection lost, retrying" past 3× `intervalMs` (default `EVENT_DAY_REFETCH_MS`), "retrying" also after a failed refetch. | Page header of event-day screens that poll (Schedule; Dashboard next). Pass exact keys of polled queries only; unpolled setup queries would make it look stale. | 1 | matches |
| `layout` | `DashboardLayout`, `Header`, `LanguageSelector`, `Sidebar`, `TournamentBanner` | `DashboardLayout` (shell, sidebar nav config with roles, tournament gate), `TournamentBanner` (active tournament name, setup progress, switch), `Header` (sidebar toggle, active tournament switcher, `LanguageSelector`), `Sidebar` (nav groups, profile menu, optional `onNavItemClick` used to close the mobile drawer). | Do not use inside pages. Edit `DashboardLayout.tsx` to add nav items. | 1 | routes |
| `loadError` | `LoadError` | Persistent inline error with a Retry button. | Initial query failures on Dashboard and Schedule. Keep cached results visible during refetch failures. | 5 | dashboard, matches |
| `loadingAnimation` | `LoadingDots`, `LoadingSpinner`, `Skeleton` | `LoadingAnimation` (dots), `LoadingSpinner`, `Skeleton`. | Dots for `Suspense` fallbacks, spinner for inline loading, skeleton for placeholder blocks. | 50 | billing, communities, components/input, components/layout, components/pagination, components/table, courts, group-standings, groups, matches, phases, player-pairs, players, rounds, routes, tournaments, users |
| `pagination` | `DesktopViewPagination`, `MainPagination`, `MobileViewPagination`, `PageInformation`, `PageSize`, `Pagination`, `PaginationItem` | `Pagination` composes `MainPagination` + `PageSize` + `PageInformation` with desktop and mobile variants. Props: `total`, `currentPage`, `pageSize`, change handlers, `name`. | Normally passed to `Table` via its `pagination` prop, not used alone. | 17 | billing, communities, components/table, courts, groups, matches, phases, player-pairs, players, rounds, tournaments, transactions, users |
| `popover` | `Popover` | Anchored floating panel inside the owning modal or document body that flips when clipped. `PopoverPosition`. | Dropdown panels (it backs `Select`, the date/time pickers and the sidebar). Props: `trigger`, `children`, `id`, `position`, `isOpen`/`onOpenChange`. | 9 | components/input, components/layout, matches, player-pairs, players |
| `showDeletedToggle` | `ShowDeletedToggle`, `DeletedChip` | `ShowDeletedToggle` is a controlled checkbox (`checked`, `onChange`, optional `id`/`label`/`disabled`) for a list's `include_deleted` flag; `DeletedChip` renders a red "Deleted" chip when `deletedAt` is set. | Lists that can show soft-deleted rows. Keep the state off by default and reset to page 1 on change. | 2 | tournaments, users |
| `table` | `ExpandedRowContent`, `Table`, `TableBody`, `TableCardList`, `TableHeader`, `TableSorter` | Generic `Table<RecordType>` with `columns`, `dataSource`, `pagination`, sorting, expandable rows, inline editable row, `onRowClick`, opt-in `cardLayout`. Rows need a `key`; use `dataSourceFormatter` from `src/utils/table.ts`. | All list pages. Scrolls horizontally on narrow screens unless the opt-in `cardLayout` prop is passed (stacked cards below `md`, or `lg` with `cardLayout.below`). | 44 | billing, communities, courts, dashboard, groups, matches, phases, player-pairs, players, rounds, second-place-rankings, tournaments, transactions, users |
| `tabs` | `Tabs` | `Tabs` with `variant` (underline/pill), `size`, controlled `activeKey`. | Switching views on one page (billing, phases). | 7 | matches, routes |
| `text` | `Caption`, `Paragraph`, `Subtitle`, `Title` | Typography wrappers `Title`, `Subtitle`, `Paragraph`, `Caption`. | Consistent headings/body text in dialogs and cards. | 10 | components/dialog, components/input |
| `tooltip` | `Tooltip` | Hover tooltip with `position`. | Short labels for icon buttons. Does not show on touch devices, so do not rely on it alone. | 5 | components/input, matches, players |

## Props quick reference

### `ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>` (`src/components/button/type.ts`)
```ts
type?: "submit" | "reset" | "button";
  variant?: ButtonVariant;
  color?: ButtonColor;
  className?: string;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  isLoading?: boolean;
  form?: string;
  size?: ButtonSize;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
```

### `ChipProps extends PropsWithChildren` (`src/components/chip/type.ts`)
```ts
value?: string | number | boolean;
  onRemove?: (value: string | number | boolean) => void;
  color?: ChipColorsType;
  style?: CSSProperties;
  className?: string;
  size?: ChipSizeType;
```

### `TabsProps` (`src/components/tabs/type.ts`)
```ts
tabs: TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  variant?: TabsVariant;
  size?: TabsSize;
  className?: string;
  fullWidth?: boolean;
```

### `TableCardLayout<RecordType>` (`src/components/table/type.ts`, passed as `Table`'s `cardLayout`)
```ts
below?: "md" | "lg";                  // breakpoint for cards, default md
title: (record) => ReactNode;
status?: (record) => ReactNode;       // chip
facts?: { label: string; render: (record) => ReactNode }[];
primaryAction?: (record) => ReactNode; // wrapped full-width; null/false omits the wrapper per record
menu?: (record) => ReactNode;          // overflow menu; null/false omits the wrapper per record
```
Below `md` (or `lg`, with `below: "lg"`) the cards replace the table; column sorting controls, `expandable` and `editableRow` are not rendered there.

### `TableHeaderProps<RecordType extends InitRecordType> extends CoreTable` (`src/components/table/type.ts`)
```ts
/** Table column */
  columns: TableColumn<RecordType>[];
  /** Whether the table has expandable rows (adds an extra column for the toggle) */
  hasExpandable?: boolean;
```

### `TableBodyProps<RecordType extends InitRecordType> extends CoreTable, ExposedTableHeaderProps<RecordType>` (`src/components/table/type.ts`)

```ts
/** Table Data Source */
  dataSource: RecordType[];
  /** empty text */
  emptyText?: string;
  emptyAction?: React.ReactNode; // next-step button or link under the empty text
  /** onRowClick event handler */
  onRowClick?: (record: RecordType) => void;
  /** Expandable row configuration */
  expandable?: TableExpandable<RecordType>;
  /** Inline editable row configuration */
  editableRow?: TableEditableRow<RecordType>;
```

### `PaginationProps` (`src/components/pagination/type.ts`)
```ts
isFetching?: boolean;
  total: number;
  currentPage: number;
  onChangeCurrentPage: (value: number) => void;
  pageSize: PageSizeType;
  onChangePageSize: (value: PageSizeType) => void;
  className?: string;
  name: string;
  hideOnOnePage?: boolean;
  pageSizeOptions?: number[];
```

## Patterns for pages

- **List page:** `Table` (columns + `dataSourceFormatter`) + `Pagination` + a `Create*` button; each row opens `Detail*` / `Update*` / `Delete*` dialogs (see features map).
- **Form dialog:** `Dialog` + TanStack Form (`useForm`) + `Input`/`Select` + `FormValidator`; submit calls a service mutation, then invalidates the list query and shows `useAlert()`.
- **Icon-only buttons** currently rely on `Tooltip` for meaning; add visible text on touch-first screens.
