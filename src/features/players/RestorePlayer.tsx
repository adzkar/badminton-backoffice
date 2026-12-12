import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useRestorePlayer } from "@/services/players";
import { useQueryClient } from "@tanstack/react-query";

interface RestorePlayerProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

/**
 * Confirm dialog that restores a soft-deleted player (`POST /tournaments/{tournamentId}/players/{id}/restore`).
 * Admin and superadmin: the caller must not render the trigger for other roles.
 * On failure (including a unique-identity `409`) the global handler shows the API message and the
 * dialog stays open, so the row stays in the list.
 */
export const RestorePlayer = (props: RestorePlayerProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: restorePlayer, isPending } = useRestorePlayer(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleRestore = async () => {
    try {
      await restorePlayer(id);
      alert({
        message: "Player restored successfully",
        severity: "success",
      });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "players", "list"],
      });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "players", "detail", id],
      });
      onClose();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Restore Player">
      <p>Are you sure you want to restore this player?</p>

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
