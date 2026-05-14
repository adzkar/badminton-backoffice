import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useUnregisterPlayer } from "@/services/player-registration";
import { useQueryClient } from "@tanstack/react-query";

interface UnregisterPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const UnregisterPlayer = (props: UnregisterPlayerProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { mutateAsync: unregisterPlayer, isPending } = useUnregisterPlayer(tournamentId);
  const alert = useAlert();
  const queryClient = useQueryClient();

  const handleUnregister = async () => {
    await unregisterPlayer(id, {
      onSuccess: () => {
        alert({
          message: "Player unregistered successfully",
          severity: "success",
        });
        queryClient.invalidateQueries({
          queryKey: ["tournaments", tournamentId, "players", "list"],
        });
        onClose();
      },
      onError: () => {
        alert({
          message: "Failed to unregister player",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Unregister Player">
      <p>Are you sure you want to unregister this player?</p>

      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={onClose} variant="outlined" disabled={isPending}>
          Cancel
        </Button>
        <Button onClick={handleUnregister} color="danger" isLoading={isPending}>
          Unregister
        </Button>
      </div>
    </Dialog>
  );
};
