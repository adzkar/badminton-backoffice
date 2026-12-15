import { Dialog } from "@/components/dialog/Dialog";
import { PhaseForm } from "./PhaseForm";
import { useUpdatePhase, useGetPhase, queryKeys } from "@/services/phases";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { LoadError } from "@/components/loadError/LoadError";
import type { UpdatePhaseRequest } from "@/types/phases";
import { useMessages } from "@/i18n/locale";
import { phases } from "@/i18n/messages/phases";

interface UpdatePhaseProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const UpdatePhase = (props: UpdatePhaseProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const t = useMessages(phases);
  const { data, isLoading, isFetching, refetch } = useGetPhase(tournamentId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.updateTitle} className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : !data?.data ? (
        <LoadError message={t.loadFailed} isRetrying={isFetching} onRetry={() => void refetch()} />
      ) : (
        <UpdatePhaseContent
          id={id}
          tournamentId={tournamentId}
          onClose={onClose}
          initialValues={{
            name: data.data.name,
            phase_type: data.data.phase_type,
            sequence: data.data.sequence,
          }}
        />
      )}
    </Dialog>
  );
};

interface UpdatePhaseContentProps {
  id: string;
  tournamentId: string;
  onClose: () => void;
  initialValues: Partial<UpdatePhaseRequest>;
}

const UpdatePhaseContent = (props: UpdatePhaseContentProps) => {
  const { id, tournamentId, onClose, initialValues } = props;

  const t = useMessages(phases);
  const alert = useAlert();
  const { mutateAsync: updatePhase, isPending } = useUpdatePhase(tournamentId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: UpdatePhaseRequest) => {
    try {
      await updatePhase(
        { id, data: value },
        {
          onSuccess: (saved) => {
            // Edit and Details read the cache first; give them the saved values right away.
            queryClient.setQueryData(queryKeys.getPhase(tournamentId, id), saved);
            queryClient.invalidateQueries({ queryKey: queryKeys.getPhase(tournamentId, id) });
            alert({
              message: t.updated,
              severity: "success",
            });
            queryClient.invalidateQueries({
              queryKey: ["tournaments", tournamentId, "phases", "list"],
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
    <PhaseForm
      onCancel={onClose}
      onSubmit={handleSubmit}
      initialValues={initialValues}
      isSubmitting={isPending}
    />
  );
};
