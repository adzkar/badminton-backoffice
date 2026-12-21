import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeletePhase } from "@/services/phases";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages } from "@/i18n/locale";
import { phases } from "@/i18n/messages/phases";

interface DeletePhaseProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const DeletePhase = (props: DeletePhaseProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: deletePhase, isPending } = useDeletePhase(tournamentId);
  const alert = useAlert();
  const t = useMessages(phases);
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    try {
      await deletePhase(id, {
        onSuccess: () => {
          alert({
            message: t.removed,
            severity: "success",
          });
          queryClient.invalidateQueries({
            queryKey: ["tournaments", tournamentId, "phases", "list"],
          });
          onClose();
        },
      });
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.deleteTitle} disableClose={isPending}>
      <p>{t.deleteConfirm}</p>

      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={onClose} variant="outlined" disabled={isPending}>
          {t.cancel}
        </Button>
        <Button onClick={handleDelete} color="danger" isLoading={isPending}>
          {t.delete}
        </Button>
      </div>
    </Dialog>
  );
};
