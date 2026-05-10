import { Dialog } from "@/components/dialog/Dialog";
import { PhaseForm } from "./PhaseForm";
import { useCreatePhase } from "@/services/phases";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/phases";
import type { CreatePhaseRequest } from "@/types/phases";

interface CreatePhaseProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
}

export const CreatePhase = (props: CreatePhaseProps) => {
  const { isOpen, onClose, tournamentId } = props;

  const alert = useAlert();
  const { mutateAsync: createPhase, isPending } = useCreatePhase(tournamentId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: CreatePhaseRequest) => {
    await createPhase(value, {
      onSuccess: () => {
        alert({
          message: "Phase created successfully",
          severity: "success",
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.getPhases(tournamentId),
        });
        onClose();
      },
      onError: () => {
        alert({
          message: "Failed to create phase",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Create Phase" className="min-w-120">
      <PhaseForm onCancel={onClose} onSubmit={handleSubmit} isSubmitting={isPending} />
    </Dialog>
  );
};
