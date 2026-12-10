import { Dialog } from "@/components/dialog/Dialog";
import { TournamentForm } from "./TournamentForm";
import { useCreateTournament } from "@/services/tournaments";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { getFormattedDateString } from "@/utils/date";
import { TournamentRequest } from "@/types/tournaments";

interface CreateTournamentProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateTournament = (props: CreateTournamentProps) => {
  const { isOpen, onClose } = props;

  const alert = useAlert();
  const { mutateAsync: createTournament } = useCreateTournament();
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
              message: "Tournament created successfully",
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
    <Dialog isOpen={isOpen} onClose={onClose} title="Create Tournament" className="min-w-180">
      <TournamentForm onCancel={onClose} onSubmit={handleSubmit} />
    </Dialog>
  );
};
