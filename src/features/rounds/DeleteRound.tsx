import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeleteRound } from "@/services/rounds";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/rounds";

interface DeleteRoundProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  phaseId: string;
}

export const DeleteRound = (props: DeleteRoundProps) => {
  const { isOpen, onClose, id, phaseId } = props;

  const { mutateAsync: deleteRound, isPending } = useDeleteRound(phaseId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    await deleteRound(id, {
      onSuccess: () => {
        alert({
          message: "Round deleted successfully",
          severity: "success",
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.getRounds(phaseId),
        });
        onClose();
      },
      onError: () => {
        alert({
          message: "Failed to delete round",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete Round">
      <p>Are you sure you want to delete this round?</p>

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
