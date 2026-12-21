import { Dialog } from "@/components/dialog/Dialog";
import { RoundForm } from "./RoundForm";
import { useUpdateRound, useGetRound } from "@/services/rounds";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import type { UpdateRoundRequest } from "@/types/rounds";
import { useMessages } from "@/i18n/locale";
import { rounds } from "@/i18n/messages/rounds";

interface UpdateRoundProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  phaseId: string;
}

export const UpdateRound = (props: UpdateRoundProps) => {
  const { isOpen, onClose, id, phaseId } = props;

  const t = useMessages(rounds);
  const { data, isLoading } = useGetRound(phaseId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.updateTitle} className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : (
        <UpdateRoundContent
          id={id}
          phaseId={phaseId}
          onClose={onClose}
          initialValues={{
            name: data?.data?.name ?? "",
            sequence: data?.data?.sequence ?? 1,
          }}
        />
      )}
    </Dialog>
  );
};

interface UpdateRoundContentProps {
  id: string;
  phaseId: string;
  onClose: () => void;
  initialValues: Partial<UpdateRoundRequest>;
}

const UpdateRoundContent = (props: UpdateRoundContentProps) => {
  const { id, phaseId, onClose, initialValues } = props;

  const t = useMessages(rounds);
  const alert = useAlert();
  const { mutateAsync: updateRound, isPending } = useUpdateRound(phaseId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: UpdateRoundRequest) => {
    try {
      await updateRound(
        { id, data: value },
        {
          onSuccess: () => {
            alert({
              message: t.updated,
              severity: "success",
            });
            queryClient.invalidateQueries({
              queryKey: ["phases", phaseId, "rounds", "list"],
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
    <RoundForm
      onCancel={onClose}
      onSubmit={handleSubmit}
      initialValues={initialValues}
      isSubmitting={isPending}
    />
  );
};
