import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useUpdatePrizeRank } from "@/services/prize";
import type { PrizeRank } from "@/types/prize";
import { useQueryClient } from "@tanstack/react-query";
import { PrizeRankForm } from "./PrizeRankForm";
import { getPlacementErrorHint } from "./utils";

interface UpdatePrizeRankProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
  /** Row snapshot captured when edit opened. Paid rows are locked (`409`) until voided. */
  prizeRank: PrizeRank | null;
}

/**
 * Dialog that changes a placement's rank or pair (`PUT /tournaments/{id}/prize-ranks/{id}`).
 * Only changed fields are sent. Errors behave as in `CreatePrizeRank`.
 */
export const UpdatePrizeRank = (props: UpdatePrizeRankProps) => {
  const { isOpen, onClose, tournamentId, prizeRank } = props;

  const alert = useAlert();
  const queryClient = useQueryClient();
  const {
    mutateAsync: updatePrizeRank,
    isPending,
    error,
    reset,
  } = useUpdatePrizeRank(tournamentId);

  const close = () => {
    reset();
    onClose();
  };

  // Closing (or resetting) mid-request would clear `isPending` and allow a second submit.
  const handleClose = () => {
    if (!isPending) close();
  };

  return (
    <Dialog isOpen={isOpen} onClose={handleClose} title="Update Placement" className="min-w-120">
      {prizeRank && (
        <PrizeRankForm
          key={prizeRank.id}
          tournamentId={tournamentId}
          prizeRank={prizeRank}
          onCancel={handleClose}
          isSubmitting={isPending}
          errorHint={getPlacementErrorHint(error)}
          onChange={reset}
          onSubmit={async ({ rank, pair_id }) => {
            const data = {
              ...(rank !== prizeRank.rank && { rank }),
              ...(pair_id !== prizeRank.pair_id && { pair_id }),
            };
            if (Object.keys(data).length === 0) {
              close();
              return;
            }
            try {
              await updatePrizeRank({ id: prizeRank.id, data });
              alert({ message: "Placement updated successfully", severity: "success" });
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
