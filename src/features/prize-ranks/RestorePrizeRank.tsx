import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useRestorePrizeRank } from "@/services/prize";
import { useQueryClient } from "@tanstack/react-query";

interface RestorePrizeRankProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

/**
 * Confirm dialog that restores a soft-deleted, unpaid prize rank
 * (`POST /tournaments/{id}/prize-ranks/{id}/restore`). The API recalculates the amounts.
 * On failure (`400` rank not configured, `409` rank full, pair already placed or row paid) the
 * global handler shows the API message and the dialog stays open.
 */
export const RestorePrizeRank = (props: RestorePrizeRankProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: restorePrizeRank, isPending } = useRestorePrizeRank(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleRestore = async () => {
    try {
      await restorePrizeRank(id);
      alert({ message: "Prize rank restored successfully", severity: "success" });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "prize-ranks", "list"],
      });
      onClose();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Restore Prize Rank">
      <p>
        Are you sure you want to restore this prize rank? Its amounts are recalculated from the
        current prize config and shuttle usage.
      </p>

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
