import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeleteCommunity } from "@/services/communities";
import { useQueryClient } from "@tanstack/react-query";

interface DeleteCommunityProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const DeleteCommunity = (props: DeleteCommunityProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: deleteCommunity, isPending } = useDeleteCommunity(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    try {
      await deleteCommunity(id, {
        onSuccess: () => {
          alert({
            message: "Community deleted successfully",
            severity: "success",
          });
          queryClient.invalidateQueries({
            queryKey: ["tournaments", tournamentId, "communities", "list"],
          });
          onClose();
        },
      });
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete Community" disableClose={isPending}>
      <p>Are you sure you want to delete this community?</p>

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
