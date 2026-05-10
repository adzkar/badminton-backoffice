import { Dialog } from "@/components/dialog/Dialog";
import { RoundForm } from "./RoundForm";
import { useCreateRound } from "@/services/rounds";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/rounds";
import type { CreateRoundRequest } from "@/types/rounds";

interface CreateRoundProps {
  isOpen: boolean;
  onClose: () => void;
  phaseId: string;
}

export const CreateRound = (props: CreateRoundProps) => {
  const { isOpen, onClose, phaseId } = props;

  const alert = useAlert();
  const { mutateAsync: createRound, isPending } = useCreateRound(phaseId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: CreateRoundRequest) => {
    await createRound(value, {
      onSuccess: () => {
        alert({
          message: "Round created successfully",
          severity: "success",
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.getRounds(phaseId),
        });
        onClose();
      },
      onError: () => {
        alert({
          message: "Failed to create round",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Create Round" className="min-w-120">
      <RoundForm onCancel={onClose} onSubmit={handleSubmit} isSubmitting={isPending} />
    </Dialog>
  );
};
