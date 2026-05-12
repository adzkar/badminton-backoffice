import { Dialog } from "@/components/dialog/Dialog";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateMatch } from "@/services/matches";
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
  const queryClient = useQueryClient();

  const createMatch = useCreateMatch(tournamentId);

  const handleSubmit = (data: CreateMatchRequest) => {
    createMatch.mutate(data, {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ["tournaments", tournamentId, "matches", "list"],
        });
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
          tournamentId={tournamentId}
          phaseId={phaseId}
        />
      </div>
    </Dialog>
  );
};
