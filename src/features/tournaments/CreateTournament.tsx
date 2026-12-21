import { Dialog } from "@/components/dialog/Dialog";
import { TournamentForm } from "./TournamentForm";
import { useCreateTournament } from "@/services/tournaments";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages } from "@/i18n/locale";
import { tournaments } from "@/i18n/messages/tournaments";
import { getFormattedDateString } from "@/utils/date";
import { TournamentRequest } from "@/types/tournaments";

interface CreateTournamentProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateTournament = (props: CreateTournamentProps) => {
  const { isOpen, onClose } = props;

  const t = useMessages(tournaments);
  const alert = useAlert();
  const { mutateAsync: createTournament, isPending } = useCreateTournament();
  const queryClient = useQueryClient();

  const handleSubmit = async (value: TournamentRequest) => {
    try {
      await createTournament(
        {
          ...value,
          started_at: value.started_at
            ? getFormattedDateString(new Date(value.started_at))
            : undefined,
          ended_at: value.ended_at ? getFormattedDateString(new Date(value.ended_at)) : undefined,
        },
        {
          onSuccess: () => {
            alert({
              message: t.created,
              severity: "success",
            });
            queryClient.invalidateQueries({ queryKey: ["tournaments", "list"] });
            onClose();
          },
        },
      );
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.createTitle} className="min-w-180">
      <TournamentForm isSubmitting={isPending} onCancel={onClose} onSubmit={handleSubmit} />
    </Dialog>
  );
};
