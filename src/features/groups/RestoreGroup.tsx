import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useRestoreGroup } from "@/services/groups";
import { useQueryClient } from "@tanstack/react-query";

interface RestoreGroupProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

/**
 * Confirm dialog that restores a soft-deleted group (`POST /tournaments/{tournamentId}/groups/{id}/restore`).
 * On failure (including a unique-identity `409`) the global handler shows the API message and the
 * dialog stays open, so the row stays in the list.
 */
export const RestoreGroup = (props: RestoreGroupProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: restoreGroup, isPending } = useRestoreGroup(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleRestore = async () => {
    try {
      await restoreGroup(id);
      alert({
        message: "Group restored successfully",
        severity: "success",
      });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "groups", "list"],
      });
      onClose();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Restore Group">
      <p>Are you sure you want to restore this group?</p>

      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={onClose} variant="outlined">
          Cancel
        </Button>
        <Button onClick={handleRestore} disabled={isPending}>
          Restore
        </Button>
      </div>
    </Dialog>
  );
};
