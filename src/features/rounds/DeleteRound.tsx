import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeleteRound } from "@/services/rounds";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages } from "@/i18n/locale";
import { rounds } from "@/i18n/messages/rounds";

interface DeleteRoundProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  phaseId: string;
}

export const DeleteRound = (props: DeleteRoundProps) => {
  const { isOpen, onClose, id, phaseId } = props;

  const { mutateAsync: deleteRound, isPending } = useDeleteRound(phaseId);
  const t = useMessages(rounds);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    try {
      await deleteRound(id, {
        onSuccess: () => {
          alert({
            message: t.removed,
            severity: "success",
          });
          queryClient.invalidateQueries({
            queryKey: ["phases", phaseId, "rounds", "list"],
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
