import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useCreatePlayer } from "@/services/players";
import { useQueryClient } from "@tanstack/react-query";
import type { CreatePlayerRequest } from "@/types/players";
import { PlayerForm } from "./PlayerForm";

interface CreatePlayerProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
}

export const CreatePlayer = (props: CreatePlayerProps) => {
  const { isOpen, onClose, tournamentId } = props;

  const alert = useAlert();
  const { mutateAsync: createPlayer, isPending } = useCreatePlayer(tournamentId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: CreatePlayerRequest) => {
    await createPlayer(value, {
      onSuccess: () => {
        alert({
          message: "Player created successfully",
          severity: "success",
        });
        queryClient.invalidateQueries({
          queryKey: ["tournaments", tournamentId, "players", "list"],
        });
        onClose();
      },
      onError: () => {
        alert({
          message: "Failed to create player",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Create Player" className="min-w-120">
      <PlayerForm
        onCancel={onClose}
        onSubmit={handleSubmit}
        isSubmitting={isPending}
        tournamentId={tournamentId}
      />
    </Dialog>
  );
};
