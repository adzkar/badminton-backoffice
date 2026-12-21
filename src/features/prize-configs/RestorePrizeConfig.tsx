import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useRestorePrizeConfig } from "@/services/prize";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages } from "@/i18n/locale";
import { prizeConfigs } from "@/i18n/messages/prizeConfigs";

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
  const t = useMessages(prizeConfigs);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleRestore = async () => {
    try {
      await restorePrizeConfig(id);
      alert({ message: t.restored, severity: "success" });
      queryClient.invalidateQueries({
        queryKey: ["tournaments", tournamentId, "prize-configs", "list"],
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
        <Button onClick={onClose} variant="outlined" disabled={isPending}>
          {t.cancel}
        </Button>
        <Button onClick={handleRestore} isLoading={isPending}>
          {t.restore}
        </Button>
      </div>
    </Dialog>
  );
};
