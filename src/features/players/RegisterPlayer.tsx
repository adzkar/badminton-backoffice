import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useRegisterPlayer } from "@/services/player-registration";
import { useQueryClient } from "@tanstack/react-query";

interface RegisterPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const RegisterPlayer = (props: RegisterPlayerProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: registerPlayer, isPending } = useRegisterPlayer(tournamentId, id);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleRegister = async () => {
    await registerPlayer(
      {},
      {
        onSuccess: () => {
          alert({
            message: "Player registered successfully",
            severity: "success",
          });
          queryClient.invalidateQueries({
            queryKey: ["tournaments", tournamentId, "players", "list"],
          });
          onClose();
        },
        onError: () => {
          alert({
            message: "Failed to register player",
            severity: "error",
          });
        },
      },
    );
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Register Player">
      <p>Are you sure you want to register this player?</p>

      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={onClose} variant="outlined" disabled={isPending}>
          Cancel
        </Button>
        <Button onClick={handleRegister} color="primary" isLoading={isPending}>
          Register
        </Button>
      </div>
    </Dialog>
  );
};
