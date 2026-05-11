import { Dialog } from "@/components/dialog/Dialog";
import { useCreateMatch } from "@/services/matches";
import { useGetRounds } from "@/services/rounds";
import { useGetCourts } from "@/services/courts";
import { useGetPlayerPairs } from "@/services/player-pairs";
import { MatchForm } from "./MatchForm";
import type { CreateMatchRequest } from "@/types/matches";
import { useAlert } from "@/hooks/useAlert";

interface CreateMatchProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
  phaseId?: string;
}

export const CreateMatch = (props: CreateMatchProps) => {
  const { isOpen, onClose, tournamentId, phaseId } = props;
  const alert = useAlert();

  const createMatch = useCreateMatch(tournamentId);
  const { data: roundsData } = useGetRounds(phaseId || "");
  const { data: courtsData } = useGetCourts(tournamentId);
  const { data: pairsData } = useGetPlayerPairs(tournamentId);

  const rounds = roundsData?.data.items ?? [];
  const courts = courtsData?.data.items ?? [];
  const playerPairs = pairsData?.data.items ?? [];

  const handleSubmit = (data: CreateMatchRequest) => {
    createMatch.mutate(data, {
      onSuccess: () => {
        alert({ severity: "success", message: "Match created successfully" });
        onClose();
      },
      onError: (error: Error) => {
        alert({ severity: "error", message: error.message });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Create Match" className="min-w-150">
      <div className="py-4">
        <MatchForm
          onSubmit={handleSubmit}
          onCancel={onClose}
          isSubmitting={createMatch.isPending}
          rounds={rounds}
          courts={courts}
          playerPairs={playerPairs}
        />
      </div>
    </Dialog>
  );
};
