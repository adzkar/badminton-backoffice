import { Dialog } from "@/components/dialog/Dialog";
import { CourtForm } from "./CourtForm";
import { useUpdateCourt, useGetCourt } from "@/services/courts";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/courts";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import type { UpdateCourtRequest } from "@/types/courts";

interface UpdateCourtProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const UpdateCourt = (props: UpdateCourtProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { data, isLoading } = useGetCourt(tournamentId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Update Court" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : (
        <UpdateCourtContent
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

interface UpdateCourtContentProps {
  id: string;
  tournamentId: string;
  onClose: () => void;
  initialValues: Partial<UpdateCourtRequest>;
}

const UpdateCourtContent = (props: UpdateCourtContentProps) => {
  const { id, tournamentId, onClose, initialValues } = props;

  const alert = useAlert();
  const { mutateAsync: updateCourt, isPending } = useUpdateCourt(tournamentId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: UpdateCourtRequest) => {
    await updateCourt(
      { id, data: value },
      {
        onSuccess: () => {
          alert({
            message: "Court updated successfully",
            severity: "success",
          });
          queryClient.invalidateQueries({ queryKey: queryKeys.getCourts(tournamentId) });
          onClose();
        },
        onError: () => {
          alert({
            message: "Failed to update court",
            severity: "error",
          });
        },
      },
    );
  };

  return (
    <CourtForm
      onCancel={onClose}
      onSubmit={handleSubmit}
      initialValues={initialValues}
      isSubmitting={isPending}
    />
  );
};
