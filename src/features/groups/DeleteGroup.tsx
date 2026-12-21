import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeleteGroup } from "@/services/groups";
import { useQueryClient } from "@tanstack/react-query";

interface DeleteGroupProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const DeleteGroup = (props: DeleteGroupProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: deleteGroup, isPending } = useDeleteGroup(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    try {
      await deleteGroup(id, {
        onSuccess: () => {
          alert({
            message: "Group deleted successfully",
            severity: "success",
          });
          queryClient.invalidateQueries({
            queryKey: ["tournaments", tournamentId, "groups", "list"],
          });
          onClose();
        },
      });
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete Group" disableClose={isPending}>
      <p>Are you sure you want to delete this group?</p>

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
