import { Dialog } from "@/components/dialog/Dialog";
import { RoundForm } from "./RoundForm";
import { useCreateRound } from "@/services/rounds";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages } from "@/i18n/locale";
import { rounds } from "@/i18n/messages/rounds";
import type { CreateRoundRequest } from "@/types/rounds";

interface CreateRoundProps {
  isOpen: boolean;
  onClose: () => void;
  phaseId: string;
}

export const CreateRound = (props: CreateRoundProps) => {
  const { isOpen, onClose, phaseId } = props;

  const t = useMessages(rounds);
  const alert = useAlert();
  const { mutateAsync: createRound, isPending } = useCreateRound(phaseId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: CreateRoundRequest) => {
    try {
      await createRound(value, {
        onSuccess: () => {
          alert({
            message: t.created,
            severity: "success",
          });
          queryClient.invalidateQueries({
            queryKey: ["phases", phaseId, "rounds", "list"],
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
      <RoundForm onCancel={onClose} onSubmit={handleSubmit} isSubmitting={isPending} />
    </Dialog>
  );
};
