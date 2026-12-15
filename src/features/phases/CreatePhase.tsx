import { Dialog } from "@/components/dialog/Dialog";
import { PhaseForm } from "./PhaseForm";
import { useCreatePhase } from "@/services/phases";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import type { CreatePhaseRequest } from "@/types/phases";
import { useMessages } from "@/i18n/locale";
import { phases } from "@/i18n/messages/phases";

interface CreatePhaseProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
}

export const CreatePhase = (props: CreatePhaseProps) => {
  const { isOpen, onClose, tournamentId } = props;

  const t = useMessages(phases);
  const alert = useAlert();
  const { mutateAsync: createPhase, isPending } = useCreatePhase(tournamentId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: CreatePhaseRequest) => {
    try {
      await createPhase(value, {
        onSuccess: () => {
          alert({
            message: t.created,
            severity: "success",
          });
          queryClient.invalidateQueries({
            queryKey: ["tournaments", tournamentId, "phases", "list"],
          });
          onClose();
        },
      });
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.createTitle} className="min-w-120">
      <PhaseForm onCancel={onClose} onSubmit={handleSubmit} isSubmitting={isPending} />
    </Dialog>
  );
};
