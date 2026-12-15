import { Chip } from "@/components/chip/Chip";
import { useMessages } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";

interface DeletedChipProps {
  /** The row's `deleted_at`; nothing renders when it is empty. */
  deletedAt?: string | null;
}

/**
 * "Deleted" chip for rows returned with `include_deleted=true`.
 * Renders nothing for live rows, so it can sit in a status column unconditionally.
 *
 * @example
 * <DeletedChip deletedAt={record.deleted_at} />
 */
export const DeletedChip = ({ deletedAt }: DeletedChipProps) => {
  const t = useMessages(common);
  if (!deletedAt) return null;
  return <Chip color="error">{t.deleted}</Chip>;
};
