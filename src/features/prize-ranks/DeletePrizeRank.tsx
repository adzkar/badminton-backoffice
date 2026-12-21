import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeletePrizeRank } from "@/services/prize";
import { useQueryClient } from "@tanstack/react-query";

interface DeletePrizeRankProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

/**
 * Confirm dialog for `DELETE /tournaments/{id}/prize-ranks/{id}` (soft delete; restorable while
 * unpaid). A `409` (paid or already deleted) is shown by the global handler and keeps it open.
 */
export const DeletePrizeRank = (props: DeletePrizeRankProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: deletePrizeRank, isPending } = useDeletePrizeRank(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    try {
      await deletePrizeRank(id);
      alert({ message: "Placement deleted successfully", severity: "success" });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "prize-ranks", "list"],
      });
      onClose();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete Placement" disableClose={isPending}>
      <p>Are you sure you want to delete this placement?</p>

      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={onClose} variant="outlined" disabled={isPending}>
          Cancel
        </Button>
        <Button onClick={handleDelete} color="danger" isLoading={isPending}>
          Delete
        </Button>
      </div>
    </Dialog>
  );
};
