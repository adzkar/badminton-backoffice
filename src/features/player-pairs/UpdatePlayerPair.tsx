import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useGetPlayerPair, useUpdatePlayerPair } from "@/services/player-pairs";
import { useGetPlayers } from "@/services/players";
import { useQueryClient } from "@tanstack/react-query";
import type { UpdatePlayerPairRequest } from "@/types/player-pairs";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { PlayerPairForm } from "./PlayerPairForm";

interface UpdatePlayerPairProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const UpdatePlayerPair = (props: UpdatePlayerPairProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { data, isLoading } = useGetPlayerPair(tournamentId, id);
  const { data: playersData, isLoading: isLoadingPlayers } = useGetPlayers(tournamentId, {
    page_size: 1000,
  });

  const isLoadingData = isLoading || isLoadingPlayers;
  const players = playersData?.data.items ?? [];

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Update Player Pair" className="min-w-120">
      {isLoadingData ? (
        <LoadingAnimation />
      ) : (
        <UpdatePlayerPairContent
          id={id}
          tournamentId={tournamentId}
          onClose={onClose}
          initialValues={{
            player1_id: data?.data.player1.id ?? "",
            player2_id: data?.data.player2.id ?? "",
            status: data?.data.status,
            notes: data?.data.notes ?? "",
          }}
          players={players}
        />
      )}
    </Dialog>
  );
};

interface UpdatePlayerPairContentProps {
  id: string;
  tournamentId: string;
  onClose: () => void;
  initialValues: Partial<UpdatePlayerPairRequest>;
  players: import("@/types/players").Player[];
}

const UpdatePlayerPairContent = (props: UpdatePlayerPairContentProps) => {
  const { id, tournamentId, onClose, initialValues, players } = props;

  const alert = useAlert();
  const { mutateAsync: updatePlayerPair, isPending } = useUpdatePlayerPair(tournamentId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: UpdatePlayerPairRequest) => {
    await updatePlayerPair(
      { id, data: value },
      {
        onSuccess: () => {
          alert({
            message: "Player pair updated successfully",
            severity: "success",
          });
          queryClient.invalidateQueries({
            queryKey: ["tournaments", tournamentId, "player-pairs", "list"],
          });
          queryClient.invalidateQueries({
            queryKey: ["tournaments", tournamentId, "player-pairs", "detail", id],
          });
          onClose();
        },
        onError: () => {
          alert({
            message: "Failed to update player pair",
            severity: "error",
          });
        },
      },
    );
  };

  return (
    <PlayerPairForm
      onCancel={onClose}
      onSubmit={handleSubmit}
      initialValues={initialValues}
      isSubmitting={isPending}
      players={players}
    />
  );
};
