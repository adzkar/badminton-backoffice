import { Dialog } from "@/components/dialog/Dialog";
import { useGetMatch, useUpdateMatch } from "@/services/matches";
import { MatchForm } from "./MatchForm";
import type { UpdateMatchRequest } from "@/types/matches";
import { useAlert } from "@/hooks/useAlert";

interface UpdateMatchProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
  phaseId?: string;
}

export const UpdateMatch = (props: UpdateMatchProps) => {
  const { isOpen, onClose, id, tournamentId, phaseId } = props;
  const alert = useAlert();

  const { data: matchData, isLoading: matchLoading } = useGetMatch(tournamentId, id);

  const updateMatch = useUpdateMatch(tournamentId);

  const match = matchData?.data;

  const handleSubmit = (data: UpdateMatchRequest) => {
    updateMatch.mutate(
      { id, data },
      {
        onSuccess: () => {
          alert({ severity: "success", message: "Match updated successfully" });
          onClose();
        },
        onError: (error: Error) => {
          alert({ severity: "error", message: error.message });
        },
      },
    );
  };

  const initialValues = match
    ? {
        court_id: match.court?.id,
        scheduled_at: match.scheduled_at || undefined,
        points_to_win: match.points_to_win,
        shuttles_used: match.shuttles_used,
      }
    : undefined;

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Update Match">
      <div className="py-4">
        {!matchLoading && match && (
          <MatchForm
            initialValues={initialValues}
            onSubmit={handleSubmit}
            onCancel={onClose}
            isSubmitting={updateMatch.isPending}
            tournamentId={tournamentId}
            phaseId={phaseId}
          />
        )}
      </div>
    </Dialog>
  );
};
