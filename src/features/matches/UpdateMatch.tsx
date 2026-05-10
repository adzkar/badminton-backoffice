import { Dialog } from "@/components/dialog/Dialog";
import { useGetMatch, useUpdateMatch } from "@/services/matches";
import { useGetRounds } from "@/services/rounds";
import { useGetCourts } from "@/services/courts";
import { useGetPlayerPairs } from "@/services/player-pairs";
import { MatchForm } from "./MatchForm";
import type { UpdateMatchRequest } from "@/types/matches";
import { useAlert } from "@/hooks/useAlert";

interface UpdateMatchProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const UpdateMatch = (props: UpdateMatchProps) => {
  const { isOpen, onClose, id, tournamentId } = props;
  const alert = useAlert();

  const { data: matchData, isLoading: matchLoading } = useGetMatch(tournamentId, id);
  const updateMatch = useUpdateMatch(tournamentId);
  const { data: roundsData } = useGetRounds(matchData?.data.round_id.id || "");
  const { data: courtsData } = useGetCourts(tournamentId);
  const { data: pairsData } = useGetPlayerPairs(tournamentId);

  const match = matchData?.data;
  const rounds = roundsData?.data.items ?? [];
  const courts = courtsData?.data.items ?? [];
  const playerPairs = pairsData?.data.items ?? [];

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
            rounds={rounds}
            courts={courts}
            playerPairs={playerPairs}
          />
        )}
      </div>
    </Dialog>
  );
};
