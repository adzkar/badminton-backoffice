import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useCreatePlayerPair } from "@/services/player-pairs";
import { useQueryClient } from "@tanstack/react-query";
import type { CreatePlayerPairRequest } from "@/types/player-pairs";
import { PlayerPairForm } from "./PlayerPairForm";

interface CreatePlayerPairProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
}

export const CreatePlayerPair = (props: CreatePlayerPairProps) => {
  const { isOpen, onClose, tournamentId } = props;

  const alert = useAlert();
  const { mutateAsync: createPlayerPair, isPending } = useCreatePlayerPair(tournamentId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: CreatePlayerPairRequest) => {
    await createPlayerPair(value, {
      onSuccess: () => {
        alert({
          message: "Player pair created successfully",
          severity: "success",
        });
        queryClient.invalidateQueries({
          queryKey: ["tournaments", tournamentId, "player-pairs", "list"],
        });
        onClose();
      },
      onError: () => {
        alert({
          message: "Failed to create player pair",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Create Player Pair" className="min-w-120">
      <PlayerPairForm
        onCancel={onClose}
        onSubmit={handleSubmit}
        isSubmitting={isPending}
        tournamentId={tournamentId}
      />
    </Dialog>
  );
};
