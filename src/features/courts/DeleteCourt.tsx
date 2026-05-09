import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeleteCourt } from "@/services/courts";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/courts";

interface DeleteCourtProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const DeleteCourt = (props: DeleteCourtProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: deleteCourt, isPending } = useDeleteCourt(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    await deleteCourt(id, {
      onSuccess: () => {
        alert({
          message: "Court deleted successfully",
          severity: "success",
        });
        queryClient.invalidateQueries({ queryKey: queryKeys.getCourts(tournamentId) });
        onClose();
      },
      onError: () => {
        alert({
          message: "Failed to delete court",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete Court">
      <p>Are you sure you want to delete this court?</p>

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
