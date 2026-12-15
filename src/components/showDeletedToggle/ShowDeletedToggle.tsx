import { Checkbox } from "@/components/input/Checkbox";
import { useMessages } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";

interface ShowDeletedToggleProps {
  /** Current `include_deleted` value. */
  checked: boolean;
  onChange: (includeDeleted: boolean) => void;
  /** Checkbox id; set a unique one when several toggles share a page. */
  id?: string;
  label?: string;
  disabled?: boolean;
}

/**
 * Checkbox that controls the `include_deleted` flag of a list query.
 * Controlled by the caller; keep the state `false` by default and pass it to the list hook's
 * `include_deleted` option. Reset the page to 1 in `onChange`, because `total` changes.
 * Pair it with `DeletedChip` on rows whose `deleted_at` is set.
 *
 * @example
 * const [includeDeleted, setIncludeDeleted] = useState(false);
 * const { data } = useGetCourts(tournamentId, { include_deleted: includeDeleted });
 * <ShowDeletedToggle checked={includeDeleted} onChange={setIncludeDeleted} />
 */
export const ShowDeletedToggle = (props: ShowDeletedToggleProps) => {
  const { checked, onChange, id = "show-deleted", label, disabled } = props;
  const t = useMessages(common);

  return (
    <Checkbox
      id={id}
      label={label ?? t.showDeleted}
      checked={checked}
      onChecked={onChange}
      disabled={disabled}
    />
  );
};
