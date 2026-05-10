import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeletePhase } from "@/services/phases";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/phases";

interface DeletePhaseProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const DeletePhase = (props: DeletePhaseProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: deletePhase, isPending } = useDeletePhase(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    await deletePhase(id, {
      onSuccess: () => {
        alert({
          message: "Phase deleted successfully",
          severity: "success",
        });
        queryClient.invalidateQueries({ queryKey: queryKeys.getPhases(tournamentId) });
        onClose();
      },
      onError: () => {
        alert({
          message: "Failed to delete phase",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete Phase">
      <p>Are you sure you want to delete this phase?</p>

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
