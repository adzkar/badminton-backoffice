import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useRestorePlayerPair } from "@/services/player-pairs";
import { useQueryClient } from "@tanstack/react-query";

interface RestorePlayerPairProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

/**
 * Confirm dialog that restores a soft-deleted player pair (`POST /tournaments/{tournamentId}/player-pairs/{id}/restore`).
 * Admin and superadmin: the caller must not render the trigger for other roles.
 * On failure (including a unique-identity `409`) the global handler shows the API message and the
 * dialog stays open, so the row stays in the list.
 */
export const RestorePlayerPair = (props: RestorePlayerPairProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: restorePlayerPair, isPending } = useRestorePlayerPair(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleRestore = async () => {
    try {
      await restorePlayerPair(id);
      alert({
        message: "Player pair restored successfully",
        severity: "success",
      });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "player-pairs", "list"],
      });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "player-pairs", "detail", id],
      });
      onClose();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Restore Player Pair">
      <p>Are you sure you want to restore this player pair?</p>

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
