import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useRestoreUser } from "@/services/users";
import { useQueryClient } from "@tanstack/react-query";

interface RestoreUserProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}

/**
 * Confirm dialog that restores a soft-deleted user (`POST /users/{id}/restore`).
 * Superadmin-only: the caller must not render the trigger for other roles.
 * On failure (including a unique-identity `409`) the global handler shows the API message and the
 * dialog stays open, so the row stays in the list.
 */
export const RestoreUser = (props: RestoreUserProps) => {
  const { isOpen, onClose, id } = props;

  const { mutateAsync: restoreUser, isPending } = useRestoreUser();
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleRestore = async () => {
    try {
      await restoreUser(id);
      alert({
        message: "User restored successfully",
        severity: "success",
      });
      queryClient.invalidateQueries({ queryKey: ["users", "list"] });
      onClose();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Restore User">
      <p>Are you sure you want to restore this user?</p>

      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={onClose} variant="outlined">
          Cancel
        </Button>
        <Button onClick={handleRestore} disabled={isPending}>
          Restore
        </Button>
      </div>
    </Dialog>
  );
};
