import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeletePlayer } from "@/services/players";
import { useQueryClient } from "@tanstack/react-query";

interface DeletePlayerProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const DeletePlayer = (props: DeletePlayerProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: deletePlayer, isPending } = useDeletePlayer(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    await deletePlayer(id, {
      onSuccess: () => {
        alert({
          message: "Player deleted successfully",
          severity: "success",
        });
        queryClient.invalidateQueries({
          queryKey: ["tournaments", tournamentId, "players", "list"],
        });
        onClose();
      },
      onError: () => {
        alert({
          message: "Failed to delete player",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete Player">
      <p>Are you sure you want to delete this player?</p>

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
