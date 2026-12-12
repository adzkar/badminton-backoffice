import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useRestoreCourt } from "@/services/courts";
import { useQueryClient } from "@tanstack/react-query";

interface RestoreCourtProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

/**
 * Confirm dialog that restores a soft-deleted court (`POST /tournaments/{tournamentId}/courts/{id}/restore`).
 * Admin and superadmin: the caller must not render the trigger for other roles.
 * On failure (including a unique-identity `409`) the global handler shows the API message and the
 * dialog stays open, so the row stays in the list.
 */
export const RestoreCourt = (props: RestoreCourtProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: restoreCourt, isPending } = useRestoreCourt(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleRestore = async () => {
    try {
      await restoreCourt(id);
      alert({
        message: "Court restored successfully",
        severity: "success",
      });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "courts", "list"],
      });
      onClose();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Restore Court">
      <p>Are you sure you want to restore this court?</p>

      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={onClose} variant="outlined" disabled={isPending}>
          Cancel
        </Button>
        <Button onClick={handleRestore} isLoading={isPending}>
          Restore
        </Button>
      </div>
    </Dialog>
  );
};
