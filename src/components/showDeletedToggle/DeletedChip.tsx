import { Chip } from "@/components/chip/Chip";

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
  if (!deletedAt) return null;
  return <Chip color="error">Deleted</Chip>;
};
