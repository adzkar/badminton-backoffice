import { Button } from "@/components/button/Button";
import { Chip } from "@/components/chip/Chip";
import { Dialog } from "@/components/dialog/Dialog";
import { DeletedChip } from "@/components/showDeletedToggle/DeletedChip";
import { useGetPrizeRanks } from "@/services/prize";
import { intlFormatDateWithTime } from "@/utils/date";
import { formatPairLabel } from "@/utils/pair";
import { formatCurrency } from "@/utils/string";

interface PrizeRankDetailProps {
  /** Prize rank id from the `?rank=` search param. */
  id: string;
  tournamentId: string;
  onClose: () => void;
}

const formatDateTime = (value: string) => intlFormatDateWithTime(new Date(value), "en");

/**
 * Read-only dialog for one prize rank, opened by `/prize-ranks?rank=<id>`. Mount only while an id
 * is set.
 *
 * Looks the rank up in the full list with `include_deleted`, so it works for a rank on another page
 * or soft-deleted. `GET /prize-ranks/{id}` is not used: the API answers `404` for deleted ranks.
 */
export const PrizeRankDetail = ({ id, tournamentId, onClose }: PrizeRankDetailProps) => {
  const { data, isLoading, isError } = useGetPrizeRanks(tournamentId, {
    all: true,
    include_deleted: true,
  });
  const rank = data?.data.items.find((item) => item.id === id);

  const facts = rank
    ? [
        ["Rank", rank.rank],
        ["Pair", formatPairLabel({ player_1: rank.player1, player_2: rank.player2 }, "Unknown")],
        ["Gross", formatCurrency(rank.gross_amount)],
        ["Shuttle deduction", formatCurrency(rank.shuttle_deduction)],
        ["Net", formatCurrency(rank.net_amount)],
        ...(rank.paid_at ? [["Paid at", formatDateTime(rank.paid_at)]] : []),
        ...(rank.voided_at ? [["Last voided", formatDateTime(rank.voided_at)]] : []),
      ]
    : [];

  return (
    <Dialog isOpen onClose={onClose} title="Prize Rank" className="w-full max-w-sm">
      {rank ? (
        <>
          <div className="flex gap-2 mb-3">
            <div>
              {rank.paid_at ? (
                <Chip color="success">Paid</Chip>
              ) : (
                <Chip color="warning">Unpaid</Chip>
              )}
            </div>
            <DeletedChip deletedAt={rank.deleted_at} />
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            {facts.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-secondary">{label}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <p className="text-secondary text-sm">
          {isLoading
            ? "Loading prize rank..."
            : isError
              ? "Could not load the prize rank."
              : "Prize rank not found in the active tournament."}
        </p>
      )}
      <div className="flex justify-end mt-6">
        <Button variant="outlined" color="other" size="small" onClick={onClose}>
          Close
        </Button>
      </div>
    </Dialog>
  );
};
