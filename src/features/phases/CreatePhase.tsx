import { Dialog } from "@/components/dialog/Dialog";
import { PhaseForm } from "./PhaseForm";
import { useCreatePhase, useGetPhases } from "@/services/phases";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import type { CreatePhaseRequest } from "@/types/phases";
import { useMessages } from "@/i18n/locale";
import { phases } from "@/i18n/messages/phases";
import { MAX_PHASE_ORDER } from "./order";

interface CreatePhaseProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
}

export const CreatePhase = (props: CreatePhaseProps) => {
  const { isOpen, onClose } = props;
  const t = useMessages(phases);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.createTitle} className="min-w-120">
      <CreatePhaseContent {...props} />
    </Dialog>
  );
};

// Mounted only while the dialog is open, so the order suggestion is computed from a fresh list.
const CreatePhaseContent = (props: CreatePhaseProps) => {
  const { onClose, tournamentId } = props;

  const t = useMessages(phases);
  const alert = useAlert();
  const { mutateAsync: createPhase, isPending } = useCreatePhase(tournamentId);
  const queryClient = useQueryClient();

  // Every active phase, whatever the page's pagination, search and "Show deleted" are.
  const activePhases = useGetPhases(tournamentId, { all: true });
  const highestOrder =
    activePhases.isFetchedAfterMount && !activePhases.isError && activePhases.data
      ? Math.max(0, ...activePhases.data.data.items.map((phase) => phase.sequence))
      : undefined;
  const isExhausted = highestOrder !== undefined && highestOrder >= MAX_PHASE_ORDER;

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
    <PhaseForm
      suggestedOrder={highestOrder === undefined || isExhausted ? undefined : highestOrder + 1}
      orderNotice={isExhausted ? t.form.orderExhausted : undefined}
      onCancel={onClose}
      onSubmit={handleSubmit}
      isSubmitting={isPending}
    />
  );
};
