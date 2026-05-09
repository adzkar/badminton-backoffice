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

  const { mutateAsync: deleteCommunity } = useDeleteCommunity(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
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
      onError: () => {
        alert({
          message: "Failed to delete community",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete Community">
      <p>Are you sure you want to delete this community?</p>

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
