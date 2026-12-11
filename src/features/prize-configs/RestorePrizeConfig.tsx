import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useRestorePrizeConfig } from "@/services/prize";
import { useQueryClient } from "@tanstack/react-query";

interface RestorePrizeConfigProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

/**
 * Confirm dialog that restores a soft-deleted prize config
 * (`POST /tournaments/{id}/prize-configs/{id}/restore`). On failure (e.g. a `409` because the
 * rank was recreated) the global handler shows the API message and the dialog stays open.
 */
export const RestorePrizeConfig = (props: RestorePrizeConfigProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: restorePrizeConfig, isPending } = useRestorePrizeConfig(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleRestore = async () => {
    try {
      await restorePrizeConfig(id);
      alert({ message: "Prize config restored successfully", severity: "success" });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "prize-configs", "list"],
      });
      onClose();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Restore Prize Config">
      <p>Are you sure you want to restore this prize config?</p>

      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={onClose} variant="outlined" disabled={isPending}>
          Cancel
        </Button>
        <Button onClick={handleRestore} isLoading={isPending}>
          Restore
        </Button>
      </div>
    </Dialog>
  );
};
