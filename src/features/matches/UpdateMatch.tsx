import { Dialog } from "@/components/dialog/Dialog";
import { useQueryClient } from "@tanstack/react-query";
import { useGetMatch, useUpdateMatch } from "@/services/matches";
import { UpdateMatchForm } from "./UpdateMatchForm";
import type { UpdateMatchRequest } from "@/types/matches";
import { useAlert } from "@/hooks/useAlert";
import { useMessages } from "@/i18n/locale";
import { matchForms } from "@/i18n/messages/matchForms";

interface UpdateMatchProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const UpdateMatch = (props: UpdateMatchProps) => {
  const { isOpen, onClose, id, tournamentId } = props;
  const alert = useAlert();
  const t = useMessages(matchForms);
  const queryClient = useQueryClient();

  const { data: matchData, isLoading: matchLoading } = useGetMatch(tournamentId, id);

  const updateMatch = useUpdateMatch(tournamentId);

  const match = matchData?.data;

  const handleSubmit = (data: UpdateMatchRequest) => {
    updateMatch.mutate(
      { id, data },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: ["tournaments", tournamentId, "matches", "list"],
          });
          alert({ severity: "success", message: t.updated });
          onClose();
        },
      },
    );
  };

  const initialValues = match
    ? {
        court_id: match.court?.id,
        scheduled_at: match.scheduled_at || undefined,
        points_to_win: match.points_to_win ?? undefined,
        shuttles_used: match.shuttles_used ?? undefined,
      }
    : undefined;

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.updateTitle} className="min-w-150">
      <div className="py-4">
        {!matchLoading && match && (
          <UpdateMatchForm
            initialValues={initialValues}
            onSubmit={handleSubmit}
            onCancel={onClose}
            isSubmitting={updateMatch.isPending}
            tournamentId={tournamentId}
            match={match}
          />
        )}
      </div>
    </Dialog>
  );
};
