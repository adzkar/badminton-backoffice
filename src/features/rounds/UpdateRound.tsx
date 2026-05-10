import { Dialog } from "@/components/dialog/Dialog";
import { RoundForm } from "./RoundForm";
import { useUpdateRound, useGetRound } from "@/services/rounds";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/rounds";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import type { UpdateRoundRequest } from "@/types/rounds";

interface UpdateRoundProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  phaseId: string;
}

export const UpdateRound = (props: UpdateRoundProps) => {
  const { isOpen, onClose, id, phaseId } = props;

  const { data, isLoading } = useGetRound(phaseId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Update Round" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : (
        <UpdateRoundContent
          id={id}
          phaseId={phaseId}
          onClose={onClose}
          initialValues={{
            name: data?.name ?? "",
            sequence: data?.sequence ?? 1,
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

  const alert = useAlert();
  const { mutateAsync: updateRound, isPending } = useUpdateRound(phaseId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: UpdateRoundRequest) => {
    await updateRound(
      { id, data: value },
      {
        onSuccess: () => {
          alert({
            message: "Round updated successfully",
            severity: "success",
          });
          queryClient.invalidateQueries({
            queryKey: queryKeys.getRounds(phaseId),
          });
          onClose();
        },
        onError: () => {
          alert({
            message: "Failed to update round",
            severity: "error",
          });
        },
      },
    );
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
