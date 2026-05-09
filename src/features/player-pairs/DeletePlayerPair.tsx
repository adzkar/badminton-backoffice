import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeletePlayerPair } from "@/services/player-pairs";
import { useQueryClient } from "@tanstack/react-query";

interface DeletePlayerPairProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const DeletePlayerPair = (props: DeletePlayerPairProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: deletePlayerPair, isPending } = useDeletePlayerPair(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    await deletePlayerPair(id, {
      onSuccess: () => {
        alert({
          message: "Player pair deleted successfully",
          severity: "success",
        });
        queryClient.invalidateQueries({
          queryKey: ["tournaments", tournamentId, "player-pairs", "list"],
        });
        onClose();
      },
      onError: () => {
        alert({
          message: "Failed to delete player pair",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete Player Pair">
      <p>Are you sure you want to delete this player pair?</p>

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
