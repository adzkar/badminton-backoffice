import { useState } from "react";
import { Button } from "@/components/button/Button";
import { DataList } from "@/components/dataList/DataList";
import { Dialog } from "@/components/dialog/Dialog";
import { SegmentedControl } from "@/components/input/SegmentedControl";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { PAYMENT_METHOD_OPTIONS } from "@/features/transactions/type";
import { useAlert } from "@/hooks/useAlert";
import { useGetPrizeRank, useMarkPrizeRankPaid } from "@/services/prize";
import type { PrizeRank } from "@/types/prize";
import type { PaymentMethod } from "@/types/transactions";
import { formatPairLabel } from "@/utils/pair";
import { formatCurrency } from "@/utils/string";
import { useQueryClient } from "@tanstack/react-query";

interface MarkPrizeRankPaidProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

/**
 * "Mark as Paid" dialog (D-07 Option B): shows the system-calculated Gross, Shuttle Deduction and
 * Net Payout, collects `payment_method` (default `cash`) and confirms with "Confirm Payout"
 * (`POST /tournaments/{id}/prize-ranks/{id}/mark-paid`).
 *
 * The breakdown is refetched when the dialog opens, because unpaid values are live. The API
 * recalculates and freezes the values at confirm time and writes the payout ledger rows, so
 * transactions and billing are invalidated on success. The dialog cannot close and Confirm is
 * disabled while the request is pending, so a payout cannot be submitted twice; a `409` (already
 * paid) refreshes the list.
 */
export const MarkPrizeRankPaid = (props: MarkPrizeRankPaidProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const alert = useAlert();
  const queryClient = useQueryClient();
  const { data, isFetching } = useGetPrizeRank(tournamentId, isOpen ? id : "");
  const { mutateAsync: markPaid, isPending } = useMarkPrizeRankPaid(tournamentId);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");

  const prizeRank = data?.data.id === id ? data.data : undefined;
  const isReady = !!prizeRank && !isFetching && !prizeRank.paid_at && !prizeRank.deleted_at;

  const close = () => {
    setPaymentMethod("cash");
    onClose();
  };

  const handleClose = () => {
    if (!isPending) close();
  };

  const handleConfirm = async () => {
    if (!isReady || isPending) return;
    try {
      const response = await markPaid({ id, data: { payment_method: paymentMethod } });
      alert({
        message: `Payout confirmed: ${formatCurrency(response.data.net_amount)} net`,
        severity: "success",
      });
      queryClient.invalidateQueries({ queryKey: ["tournaments", tournamentId, "transactions"] });
      queryClient.invalidateQueries({ queryKey: ["tournaments", tournamentId, "billing"] });
      close();
    } catch {
      // Message shown by the global MutationCache handler; the dialog stays open.
    } finally {
      queryClient.invalidateQueries({ queryKey: ["tournaments", tournamentId, "prize-ranks"] });
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={handleClose} title="Mark as Paid" className="min-w-120">
      {!prizeRank ? (
        <LoadingAnimation />
      ) : (
        <div className="flex flex-col gap-4">
          <DataList<PrizeRank>
            data={prizeRank}
            items={[
              { label: "Rank", fnDataIndex: (r) => r.rank },
              {
                label: "Pair",
                fnDataIndex: (r) =>
                  formatPairLabel({ player_1: r.player1, player_2: r.player2 }, "Unknown"),
              },
              { label: "Gross", render: (r) => formatCurrency(r.gross_amount) },
              {
                label: "Shuttle Deduction",
                render: (r) =>
                  r.shuttle_deduction > 0 ? `− ${formatCurrency(r.shuttle_deduction)}` : "—",
              },
              {
                label: "Net Payout",
                render: (r) => (
                  <span className="font-semibold">{formatCurrency(r.net_amount)}</span>
                ),
              },
            ]}
          />

          <p className="text-secondary text-sm">
            Values are calculated by the system and freeze when you confirm. The payout and any
            shuttle deduction are recorded as transactions.
          </p>
          {prizeRank.paid_at && (
            <p className="text-warning text-sm">This placement is already paid.</p>
          )}
          {prizeRank.deleted_at && (
            <p className="text-warning text-sm">This placement was deleted.</p>
          )}

          <SegmentedControl<PaymentMethod>
            name="payment_method"
            label="Payment method"
            direction="row"
            value={paymentMethod}
            onChange={setPaymentMethod}
            options={PAYMENT_METHOD_OPTIONS}
            disabled={isPending}
          />

          <div className="flex justify-end gap-2">
            <Button onClick={handleClose} variant="outlined" disabled={isPending}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={!isReady} isLoading={isPending}>
              Confirm Payout
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
};
