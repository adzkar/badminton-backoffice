import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useRestorePhase } from "@/services/phases";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages } from "@/i18n/locale";
import { phases } from "@/i18n/messages/phases";

interface RestorePhaseProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

/**
 * Confirm dialog that restores a soft-deleted phase (`POST /tournaments/{tournamentId}/phases/{id}/restore`).
 * On failure (including a unique-identity `409`) the global handler shows the API message and the
 * dialog stays open, so the row stays in the list.
 */
export const RestorePhase = (props: RestorePhaseProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: restorePhase, isPending } = useRestorePhase(tournamentId);
  const alert = useAlert();
  const t = useMessages(phases);
  const queryClient = useQueryClient();

  const handleRestore = async () => {
    try {
      await restorePhase(id);
      alert({
        message: t.restored,
        severity: "success",
      });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "phases", "list"],
      });
      onClose();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.restoreTitle}>
      <p>{t.restoreConfirm}</p>

      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={onClose} variant="outlined">
          {t.cancel}
        </Button>
        <Button onClick={handleRestore} disabled={isPending}>
          {t.restore}
        </Button>
      </div>
    </Dialog>
  );
};
