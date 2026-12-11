import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeleteTournament } from "@/services/tournaments";
import { useQueryClient } from "@tanstack/react-query";

interface DeleteTournamentProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}

export const DeleteTournament = (props: DeleteTournamentProps) => {
  const { isOpen, onClose, id } = props;

  const { mutateAsync: deleteTournament } = useDeleteTournament();
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    try {
      await deleteTournament(id);
      alert({
        message: "Tournament deleted successfully",
        severity: "success",
      });
      queryClient.invalidateQueries({ queryKey: ["tournaments", "list"] });
      onClose();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete Tournament">
      <p>Are you sure you want to delete this tournament?</p>

      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={onClose} variant="outlined">
          Cancel
        </Button>
        <Button onClick={handleDelete} color="danger">
          Delete
        </Button>
      </div>
    </Dialog>
  );
};
