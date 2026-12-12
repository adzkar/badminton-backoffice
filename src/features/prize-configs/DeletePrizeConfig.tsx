import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeletePrizeConfig } from "@/services/prize";
import { useQueryClient } from "@tanstack/react-query";

interface DeletePrizeConfigProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

/** Confirm dialog for `DELETE /tournaments/{id}/prize-configs/{id}`. `409` (rank still held) is shown by the global handler and keeps the dialog open. */
export const DeletePrizeConfig = (props: DeletePrizeConfigProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: deletePrizeConfig, isPending } = useDeletePrizeConfig(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    try {
      await deletePrizeConfig(id, {
        onSuccess: () => {
          alert({ message: "Prize config deleted successfully", severity: "success" });
          queryClient.invalidateQueries({
            queryKey: ["tournaments", tournamentId, "prize-configs", "list"],
          });
          onClose();
        },
      });
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete Prize Config">
      <p>Are you sure you want to delete this prize config?</p>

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
