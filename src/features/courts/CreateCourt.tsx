import { Dialog } from "@/components/dialog/Dialog";
import { CourtForm } from "./CourtForm";
import { useCreateCourt } from "@/services/courts";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/courts";
import type { CreateCourtRequest } from "@/types/courts";

interface CreateCourtProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
}

export const CreateCourt = (props: CreateCourtProps) => {
  const { isOpen, onClose, tournamentId } = props;

  const alert = useAlert();
  const { mutateAsync: createCourt, isPending } = useCreateCourt(tournamentId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: CreateCourtRequest) => {
    await createCourt(value, {
      onSuccess: () => {
        alert({
          message: "Court created successfully",
          severity: "success",
        });
        queryClient.invalidateQueries({ queryKey: queryKeys.getCourts(tournamentId) });
        onClose();
      },
      onError: () => {
        alert({
          message: "Failed to create court",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Create Court" className="min-w-120">
      <CourtForm onCancel={onClose} onSubmit={handleSubmit} isSubmitting={isPending} />
    </Dialog>
  );
};
