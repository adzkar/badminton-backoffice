import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useGetPlayer, useUpdatePlayer } from "@/services/players";
import { useQueryClient } from "@tanstack/react-query";
import type { UpdatePlayerRequest } from "@/types/players";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { PlayerForm } from "./PlayerForm";

interface UpdatePlayerProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const UpdatePlayer = (props: UpdatePlayerProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { data, isLoading } = useGetPlayer(tournamentId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Update Player" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : (
        <UpdatePlayerContent
          id={id}
          tournamentId={tournamentId}
          onClose={onClose}
          initialValues={{
            community_id: data?.data.community.id ?? "",
            name: data?.data.name ?? "",
            phone: data?.data.phone ?? "",
          }}
        />
      )}
    </Dialog>
  );
};

interface UpdatePlayerContentProps {
  id: string;
  tournamentId: string;
  onClose: () => void;
  initialValues: Partial<UpdatePlayerRequest>;
}

const UpdatePlayerContent = (props: UpdatePlayerContentProps) => {
  const { id, tournamentId, onClose, initialValues } = props;

  const alert = useAlert();
  const { mutateAsync: updatePlayer, isPending } = useUpdatePlayer(tournamentId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: UpdatePlayerRequest) => {
    await updatePlayer(
      { id, data: value },
      {
        onSuccess: () => {
          alert({
            message: "Player updated successfully",
            severity: "success",
          });
          queryClient.invalidateQueries({
            queryKey: ["tournaments", tournamentId, "players", "list"],
          });
          queryClient.invalidateQueries({
            queryKey: ["tournaments", tournamentId, "players", "detail", id],
          });
          onClose();
        },
        onError: () => {
          alert({
            message: "Failed to update player",
            severity: "error",
          });
        },
      },
    );
  };

  return (
    <PlayerForm
      onCancel={onClose}
      onSubmit={handleSubmit}
      initialValues={initialValues}
      isSubmitting={isPending}
      tournamentId={tournamentId}
    />
  );
};
