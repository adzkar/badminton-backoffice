import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useDeleteTournament } from "@/services/tournaments";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages } from "@/i18n/locale";
import { tournaments } from "@/i18n/messages/tournaments";

interface DeleteTournamentProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}

export const DeleteTournament = (props: DeleteTournamentProps) => {
  const { isOpen, onClose, id } = props;

  const { mutateAsync: deleteTournament, isPending } = useDeleteTournament();
  const t = useMessages(tournaments);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleDelete = async () => {
    try {
      await deleteTournament(id);
      alert({
        message: t.removed,
        severity: "success",
      });
      queryClient.invalidateQueries({ queryKey: ["tournaments", "list"] });
      onClose();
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
