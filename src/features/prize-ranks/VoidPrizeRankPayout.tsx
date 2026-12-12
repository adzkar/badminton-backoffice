import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useVoidPrizeRankPayout } from "@/services/prize";
import { useQueryClient } from "@tanstack/react-query";

interface VoidPrizeRankPayoutProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

/**
 * Confirm dialog for `POST /tournaments/{id}/prize-ranks/{id}/void-payout`. The API soft-deletes
 * the payout ledger rows, unlocks the placement (values go back to live) and records the void
 * time. The dialog cannot close while pending; a `409` (not paid) refreshes the list.
 */
export const VoidPrizeRankPayout = (props: VoidPrizeRankPayoutProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: voidPayout, isPending } = useVoidPrizeRankPayout(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleClose = () => {
    if (!isPending) onClose();
  };

  const handleVoid = async () => {
    if (isPending) return;
    try {
      await voidPayout(id);
      alert({ message: "Payout voided", severity: "success" });
      queryClient.invalidateQueries({ queryKey: ["tournaments", tournamentId, "transactions"] });
      queryClient.invalidateQueries({ queryKey: ["tournaments", tournamentId, "billing"] });
      onClose();
    } catch {
      // Shown by the global MutationCache handler.
    } finally {
      queryClient.invalidateQueries({ queryKey: ["tournaments", tournamentId, "prize-ranks"] });
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={handleClose} title="Void Payout">
      <p>
        Void this payout? Its payout and shuttle deduction transactions are removed, and the
        placement becomes editable again with live values.
      </p>

      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={handleClose} variant="outlined" disabled={isPending}>
          Cancel
        </Button>
        <Button onClick={handleVoid} color="danger" isLoading={isPending}>
          Void Payout
        </Button>
      </div>
    </Dialog>
  );
};
