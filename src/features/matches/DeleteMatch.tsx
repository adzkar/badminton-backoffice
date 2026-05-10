import { Icon } from "@iconify/react";
import { Dialog } from "@/components/dialog/Dialog";
import { Button } from "@/components/button/Button";
import { useDeleteMatch } from "@/services/matches";
import { useAlert } from "@/hooks/useAlert";

interface DeleteMatchProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const DeleteMatch = (props: DeleteMatchProps) => {
  const { isOpen, onClose, id, tournamentId } = props;
  const alert = useAlert();

  const deleteMatch = useDeleteMatch(tournamentId, id);

  const handleDelete = () => {
    deleteMatch.mutate(undefined, {
      onSuccess: () => {
        alert({ severity: "success", message: "Match deleted successfully" });
        onClose();
      },
      onError: (error: Error) => {
        alert({ severity: "error", message: error.message });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Delete Match">
      <div className="py-6">
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-error/10 flex items-center justify-center mb-4">
            <Icon icon="lucide:alert-triangle" className="w-6 h-6 text-error" />
          </div>
          <p className="text-primary mb-2">Are you sure you want to delete this match?</p>
          <p className="text-secondary text-sm">This action cannot be undone.</p>
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outlined" onClick={onClose} disabled={deleteMatch.isPending}>
            Cancel
          </Button>
          <Button
            variant="filled"
            color="danger"
            onClick={handleDelete}
            isLoading={deleteMatch.isPending}
            icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
          >
            Delete
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
