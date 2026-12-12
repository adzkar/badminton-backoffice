import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useCreatePrizeRank } from "@/services/prize";
import { useQueryClient } from "@tanstack/react-query";
import { PrizeRankForm } from "./PrizeRankForm";
import { getPlacementErrorHint } from "./utils";

interface CreatePrizeRankProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
}

/**
 * Dialog that places a pair at a rank (`POST /tournaments/{id}/prize-ranks`). The API message of a
 * failure is alerted globally; known `400`/`409` cases also show a hint in the form.
 */
export const CreatePrizeRank = (props: CreatePrizeRankProps) => {
  const { isOpen, onClose, tournamentId } = props;

  const alert = useAlert();
  const queryClient = useQueryClient();
  const {
    mutateAsync: createPrizeRank,
    isPending,
    error,
    reset,
  } = useCreatePrizeRank(tournamentId);

  const close = () => {
    reset();
    onClose();
  };

  // Closing (or resetting) mid-request would clear `isPending` and allow a second submit.
  const handleClose = () => {
    if (!isPending) close();
  };

  return (
    <Dialog isOpen={isOpen} onClose={handleClose} title="Place Pair" className="min-w-120">
      {isOpen && (
        <PrizeRankForm
          tournamentId={tournamentId}
          onCancel={handleClose}
          isSubmitting={isPending}
          errorHint={getPlacementErrorHint(error)}
          onChange={reset}
          onSubmit={async (value) => {
            try {
              await createPrizeRank(value);
              alert({ message: "Pair placed successfully", severity: "success" });
              queryClient.invalidateQueries({
                queryKey: ["tournaments", tournamentId, "prize-ranks", "list"],
              });
              close();
            } catch {
              // Message shown by the global MutationCache handler; hint shown in the form.
            }
          }}
        />
      )}
    </Dialog>
  );
};
