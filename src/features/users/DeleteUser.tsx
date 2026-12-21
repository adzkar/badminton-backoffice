import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeleteUser } from "@/services/users";
import { useQueryClient } from "@tanstack/react-query";

interface DeleteUserProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}

export const DeleteUser = (props: DeleteUserProps) => {
  const { isOpen, onClose, id } = props;

  const { mutateAsync: deleteUser, isPending } = useDeleteUser();
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    try {
      await deleteUser(id);
      alert({
        message: "User deleted successfully",
        severity: "success",
      });
      queryClient.invalidateQueries({ queryKey: ["users", "list"] });
      onClose();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete User" disableClose={isPending}>
      <p>Are you sure you want to delete this user?</p>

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
