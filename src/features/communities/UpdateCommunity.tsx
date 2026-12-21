import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useGetCommunity, useUpdateCommunity } from "@/services/communities";
import { useQueryClient } from "@tanstack/react-query";
import type { UpdateCommunityRequest } from "@/types/communities";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { CommunityForm } from "./CommunityForm";

interface UpdateCommunityProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const UpdateCommunity = (props: UpdateCommunityProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { data, isLoading } = useGetCommunity(tournamentId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Update Community" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : (
        <UpdateCommunityContent
          id={id}
          tournamentId={tournamentId}
          onClose={onClose}
          initialValues={{
            name: data?.data.name ?? "",
          }}
        />
      )}
    </Dialog>
  );
};

interface UpdateCommunityContentProps {
  id: string;
  tournamentId: string;
  onClose: () => void;
  initialValues: Partial<UpdateCommunityRequest>;
}

const UpdateCommunityContent = (props: UpdateCommunityContentProps) => {
  const { id, tournamentId, onClose, initialValues } = props;

  const alert = useAlert();
  const { mutateAsync: updateCommunity, isPending } = useUpdateCommunity(tournamentId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: UpdateCommunityRequest) => {
    try {
      await updateCommunity(
        { id, data: value },
        {
          onSuccess: () => {
            alert({
              message: "Community updated successfully",
              severity: "success",
            });
            queryClient.invalidateQueries({
              queryKey: ["tournaments", tournamentId, "communities", "list"],
            });
            queryClient.invalidateQueries({
              queryKey: ["tournaments", tournamentId, "communities", "detail", id],
            });
            onClose();
          },
        },
      );
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <CommunityForm
      isSubmitting={isPending}
      onCancel={onClose}
      onSubmit={handleSubmit}
      initialValues={initialValues}
    />
  );
};
