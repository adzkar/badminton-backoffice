import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useRestoreTournament } from "@/services/tournaments";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages } from "@/i18n/locale";
import { tournaments } from "@/i18n/messages/tournaments";

interface RestoreTournamentProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}

/**
 * Confirm dialog that restores a soft-deleted tournament (`POST /tournaments/{id}/restore`).
 * Superadmin-only: the caller must not render the trigger for other roles.
 * On failure (including a unique-identity `409`) the global handler shows the API message and the
 * dialog stays open, so the row stays in the list.
 */
export const RestoreTournament = (props: RestoreTournamentProps) => {
  const { isOpen, onClose, id } = props;

  const { mutateAsync: restoreTournament, isPending } = useRestoreTournament();
  const t = useMessages(tournaments);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleRestore = async () => {
    try {
      await restoreTournament(id);
      alert({
        message: t.restored,
        severity: "success",
      });
      queryClient.invalidateQueries({ queryKey: ["tournaments", "list"] });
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
