import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useRestoreTransaction } from "@/services/transactions";
import { useQueryClient } from "@tanstack/react-query";

interface RestoreTransactionProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

/**
 * Confirm dialog that restores a soft-deleted transaction
 * (`POST /tournaments/{id}/transactions/{id}/restore`). Not for payout rows: the API locks them.
 * On failure (e.g. `409`) the global handler shows the API message, the dialog stays open and the
 * row is kept.
 */
export const RestoreTransaction = (props: RestoreTransactionProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: restoreTransaction, isPending } = useRestoreTransaction(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleRestore = async () => {
    try {
      await restoreTransaction(id);
      alert({ message: "Transaction restored successfully", severity: "success" });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "transactions", "list"],
      });
      onClose();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Restore Transaction">
      <p>Are you sure you want to restore this transaction?</p>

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
