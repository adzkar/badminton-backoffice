import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useCreateCommunity } from "@/services/communities";
import { useQueryClient } from "@tanstack/react-query";
import type { CreateCommunityRequest } from "@/types/communities";
import { CommunityForm } from "./CommunityForm";

interface CreateCommunityProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
}

export const CreateCommunity = (props: CreateCommunityProps) => {
  const { isOpen, onClose, tournamentId } = props;

  const alert = useAlert();
  const { mutateAsync: createCommunity, isPending } = useCreateCommunity(tournamentId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: CreateCommunityRequest) => {
    try {
      await createCommunity(value, {
        onSuccess: () => {
          alert({
            message: "Community created successfully",
            severity: "success",
          });
          queryClient.invalidateQueries({
            queryKey: ["tournaments", tournamentId, "communities", "list"],
          });
          onClose();
        },
      });
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Create Community" className="min-w-120">
      <CommunityForm isSubmitting={isPending} onCancel={onClose} onSubmit={handleSubmit} />
    </Dialog>
  );
};
