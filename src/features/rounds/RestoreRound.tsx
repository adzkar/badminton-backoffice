import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useRestoreRound } from "@/services/rounds";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages } from "@/i18n/locale";
import { rounds } from "@/i18n/messages/rounds";

interface RestoreRoundProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  phaseId: string;
}

/**
 * Confirm dialog that restores a soft-deleted round (`POST /phases/{phaseId}/rounds/{id}/restore`).
 * On failure (including a unique-identity `409`) the global handler shows the API message and the
 * dialog stays open, so the row stays in the list.
 */
export const RestoreRound = (props: RestoreRoundProps) => {
  const { isOpen, onClose, id, phaseId } = props;

  const { mutateAsync: restoreRound, isPending } = useRestoreRound(phaseId);
  const t = useMessages(rounds);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleRestore = async () => {
    try {
      await restoreRound(id);
      alert({
        message: t.restored,
        severity: "success",
      });
      queryClient.invalidateQueries({
        queryKey: ["phases", phaseId, "rounds", "list"],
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
