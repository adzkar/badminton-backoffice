import { Dialog } from "@/components/dialog/Dialog";
import { TournamentForm } from "./TournamentForm";
import { useUpdateTournament } from "@/services/tournaments";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages } from "@/i18n/locale";
import { tournaments } from "@/i18n/messages/tournaments";
import { getFormattedDateString } from "@/utils/date";
import { TournamentRequest } from "@/types/tournaments";
import { useGetTournament } from "@/services/tournaments";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { TOURNAMENT_CHANGE_EVENT } from "@/constants/tournament";
import { storage, StorageKey } from "@/utils/storage";

interface UpdateTournamentProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}

export const UpdateTournament = (props: UpdateTournamentProps) => {
  const { isOpen, onClose, id } = props;

  const t = useMessages(tournaments);
  const { data, isLoading } = useGetTournament(id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.updateTitle} className="min-w-180">
      {isLoading ? (
        <LoadingAnimation />
      ) : (
        <UpdateTournamentContent
          id={id}
          onClose={onClose}
          initialValues={{
            name: data?.data.name ?? "",
            started_at: data?.data.started_at ?? "",
            ended_at: data?.data.ended_at ?? "",
            status: data?.data.status ?? "draft",
            registration_fee: data?.data.registration_fee ?? 0,
            shuttle_deposit: data?.data.shuttle_deposit ?? 0,
            shuttle_price: data?.data.shuttle_price ?? 0,
          }}
        />
      )}
    </Dialog>
  );
};

interface UpdateTournamentContentProps {
  id: string;
  onClose: () => void;
  initialValues: Partial<TournamentRequest>;
}

const UpdateTournamentContent = (props: UpdateTournamentContentProps) => {
  const { id, onClose, initialValues } = props;

  const t = useMessages(tournaments);
  const alert = useAlert();
  const { mutateAsync: updateTournament, isPending } = useUpdateTournament();
  const queryClient = useQueryClient();

  const handleSubmit = async (value: TournamentRequest) => {
    try {
      await updateTournament(
        {
          id,
          data: {
            ...value,
            started_at: value.started_at
              ? getFormattedDateString(new Date(value.started_at))
              : undefined,
            ended_at: value.ended_at ? getFormattedDateString(new Date(value.ended_at)) : undefined,
          },
        },
        {
          onSuccess: () => {
            alert({
              message: t.updated,
              severity: "success",
            });
            queryClient.invalidateQueries({ queryKey: ["tournaments", "list"] });
            // Keep the active tournament's stored name in step with a rename.
            if (id === storage.get(StorageKey.ActiveTournamentId)) {
              storage.set(StorageKey.ActiveTournamentName, value.name);
              window.dispatchEvent(
                new CustomEvent(TOURNAMENT_CHANGE_EVENT, { detail: { tournamentId: id } }),
              );
            }
            onClose();
          },
        },
      );
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <TournamentForm
      isSubmitting={isPending}
      onCancel={onClose}
      onSubmit={handleSubmit}
      initialValues={initialValues}
    />
  );
};
