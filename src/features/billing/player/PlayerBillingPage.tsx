import { useActiveTournament } from "@/hooks/useActiveTournament";
import { Icon } from "@iconify/react";
import { Link } from "@tanstack/react-router";
import {
  useGetPlayerSummary,
  useGetPlayerOutstanding,
  useGetPlayerReceipts,
} from "@/services/billing";
import { useGetMatches } from "@/services/matches";
import type { MatchListItem } from "@/types/matches";
import { Skeleton } from "@/components/loadingAnimation/Skeleton";
import { intlFormatDate } from "@/utils/date";

interface PlayerBillingPageProps {
  playerId: string;
}

function formatCurrency(amount: number | undefined | null) {
  return (amount ?? 0).toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
  });
}

/** Pairs and players can be unseeded (null in the API); show "TBD" instead of crashing. */
function pairLabel(pair: MatchListItem["pair_a"] | null | undefined) {
  return `${pair?.player_1?.name ?? "TBD"} / ${pair?.player_2?.name ?? "TBD"}`;
}

function SectionHeader({ title, icon }: { title: string; icon: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <Icon icon={icon} className="w-5 h-5 text-[var(--color-accent)]" />
      <h2 className="font-display text-xl">{title}</h2>
    </div>
  );
}

/**
 * Billing detail for one player (`playerId` from the URL): outstanding amounts, summary and receipts.
 *
 * Route: `/billing/players/$playerId` (see `docs/map/routes.md`).
 * Services: `billing`, `matches`, `players`.
 *
 * Credit (overpayment) cards appear only when non-zero. Matches tolerate
 * unseeded pairs/players.
 */
export function PlayerBillingPage({ playerId }: PlayerBillingPageProps) {
  const tournamentId = useActiveTournament();

  const { data: summaryRes, isLoading: isLoadingSummary } = useGetPlayerSummary(
    tournamentId,
    playerId,
  );
  const { data: outstandingRes, isLoading: isLoadingOutstanding } = useGetPlayerOutstanding(
    tournamentId,
    playerId,
  );
  const { data: receiptsRes, isLoading: isLoadingReceipts } = useGetPlayerReceipts(
    tournamentId,
    playerId,
  );
  const { data: matchesRes, isLoading: isLoadingMatches } = useGetMatches(tournamentId, {
    player_id: playerId,
    all: true,
  });

  const summary = summaryRes?.data;
  const outstanding = outstandingRes?.data;
  const receipts = receiptsRes?.data;
  const matches = matchesRes?.data.items ?? [];
  const totalMatches = matchesRes?.data.total ?? 0;
  const playerName = summary?.player_name ?? outstanding?.player_name ?? "";

  return (
    <>
      <div className="mb-8 animate-shuttle-up">
        <div className="flex flex-wrap items-center gap-2 mb-1 text-sm text-secondary">
          <Link
            to="/billing/players"
            className="hover:text-[var(--color-accent)] transition-colors"
          >
            Billing
          </Link>
          <Icon icon="lucide:chevron-right" className="w-3.5 h-3.5" />
          <Link
            to="/billing/players"
            className="hover:text-[var(--color-accent)] transition-colors"
          >
            Players
          </Link>
          <Icon icon="lucide:chevron-right" className="w-3.5 h-3.5" />
          {isLoadingSummary ? (
            <Skeleton className="h-4 w-24" />
          ) : (
            <span className="capitalize wrap-anywhere">{playerName}</span>
          )}
        </div>
        {isLoadingSummary ? (
          <Skeleton className="h-10 w-48 mt-1" />
        ) : (
          <h1 className="font-display text-4xl capitalize wrap-anywhere">{playerName}</h1>
        )}
        <p className="text-secondary mt-2">Billing overview for this player.</p>
      </div>

      {/* Summary Section */}
      <div className="mb-10">
        <SectionHeader title="Summary" icon="lucide:wallet" />
        {isLoadingSummary ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-[var(--radius-md)]" />
            ))}
          </div>
        ) : summary ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <SummaryCard
              label="Registration Fee"
              value={formatCurrency(summary.registration_fee.required)}
            />
            <SummaryCard
              label="Shuttle Deposit"
              value={formatCurrency(summary.shuttle_cock_usage.deposit_paid)}
            />
            <SummaryCard
              label="Shuttle Usage"
              value={formatCurrency(summary.shuttle_cock_usage.deposit_used)}
            />
            <SummaryCard
              label="Shuttles Used"
              value={String(summary.shuttle_cock_usage.shuttles_used)}
            />
            <SummaryCard
              label="Total Paid"
              value={formatCurrency(summary.overall_balance.total_paid)}
            />
            <SummaryCard
              label="Outstanding Balance"
              value={formatCurrency(summary.overall_balance.total_outstanding)}
              highlight={(summary.overall_balance.total_outstanding ?? 0) > 0}
            />
            {summary.registration_fee.credit > 0 && (
              <SummaryCard
                label="Registration Fee Credit"
                value={formatCurrency(summary.registration_fee.credit)}
                tone="success"
              />
            )}
            {summary.shuttle_cock_usage.credit > 0 && (
              <SummaryCard
                label="Shuttle Credit"
                value={formatCurrency(summary.shuttle_cock_usage.credit)}
                tone="success"
              />
            )}
            {summary.overall_balance.total_credit > 0 && (
              <SummaryCard
                label="Credit (Overpaid)"
                value={formatCurrency(summary.overall_balance.total_credit)}
                tone="success"
              />
            )}
          </div>
        ) : (
          <p className="text-secondary text-sm">No summary available.</p>
        )}
      </div>

      {/* Outstanding + Receipts side-by-side */}
      <div className="mb-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Outstanding Section */}
        <div>
          <SectionHeader title="Outstanding Charges" icon="lucide:alert-circle" />
          {isLoadingOutstanding ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-[var(--radius-md)]" />
              ))}
            </div>
          ) : outstanding && outstanding.outstanding_items.length > 0 ? (
            <>
              <div className="card divide-y divide-[var(--color-border)]">
                {outstanding.outstanding_items.map((item) => (
                  <div
                    key={`${item.type}-${item.description}`}
                    className="flex items-center justify-between gap-4 py-3 px-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium capitalize wrap-anywhere">
                        {item.description}
                      </p>
                      <p className="text-xs text-secondary capitalize">
                        {item.type}
                        {item.due_date && (
                          <span className="ml-1">
                            · due {intlFormatDate(new Date(item.due_date), "en")}
                          </span>
                        )}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-sm font-medium text-[var(--color-error)]">
                      {formatCurrency(item.amount)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-end gap-2">
                <span className="text-sm text-secondary">Total Outstanding</span>
                <span className="font-mono font-semibold text-[var(--color-error)]">
                  {formatCurrency(outstanding.total_outstanding)}
                </span>
              </div>
            </>
          ) : (
            <p className="text-secondary text-sm">No outstanding charges.</p>
          )}
        </div>

        {/* Receipts Section */}
        <div>
          <SectionHeader title="Payment Receipts" icon="lucide:receipt" />
          {isLoadingReceipts ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-[var(--radius-md)]" />
              ))}
            </div>
          ) : receipts && receipts.receipts.length > 0 ? (
            <>
              <div className="card divide-y divide-[var(--color-border)]">
                {receipts.receipts.map((receipt) => (
                  <div
                    key={receipt.transaction_id}
                    className="flex items-center justify-between gap-4 py-3 px-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium capitalize">{receipt.type}</p>
                      <p className="text-xs text-secondary">
                        <span className="capitalize">{receipt.payment_method}</span>
                        {receipt.notes && <span className="wrap-anywhere"> · {receipt.notes}</span>}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-sm font-medium text-[var(--color-success)]">
                        {formatCurrency(receipt.amount)}
                      </p>
                      <p className="text-xs text-secondary">
                        {intlFormatDate(new Date(receipt.paid_at), "en")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-end gap-2">
                <span className="text-sm text-secondary">Total Paid</span>
                <span className="font-mono font-semibold text-[var(--color-success)]">
                  {formatCurrency(receipts.total_paid)}
                </span>
              </div>
              {receipts.total_credit > 0 && (
                <div className="mt-1 flex items-center justify-end gap-2">
                  <span className="text-sm text-secondary">Credit</span>
                  <span className="font-mono font-semibold text-[var(--color-success)]">
                    {formatCurrency(receipts.total_credit)}
                  </span>
                </div>
              )}
            </>
          ) : (
            <p className="text-secondary text-sm">No payment receipts found.</p>
          )}
        </div>
      </div>

      {/* Matches Section */}
      <div className="mb-10">
        <SectionHeader title="Matches" icon="lucide:swords" />
        {totalMatches > matches.length && (
          <p className="text-secondary text-sm mb-3">
            Showing the first {matches.length} of {totalMatches} matches.
          </p>
        )}
        {isLoadingMatches ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-[var(--radius-md)]" />
            ))}
          </div>
        ) : matches.length > 0 ? (
          <div className="card divide-y divide-[var(--color-border)]">
            {matches.map((match) => {
              const isPlayerInPairA =
                match.pair_a?.player_1?.id === playerId || match.pair_a?.player_2?.id === playerId;
              const myPair = isPlayerInPairA ? match.pair_a : match.pair_b;
              const opponentPair = isPlayerInPairA ? match.pair_b : match.pair_a;
              const myScore = isPlayerInPairA
                ? match.winner_id === match.pair_a?.id
                  ? match.winner_score
                  : match.loser_score
                : match.winner_id === match.pair_b?.id
                  ? match.winner_score
                  : match.loser_score;
              const opponentScore = isPlayerInPairA
                ? match.winner_id === match.pair_b?.id
                  ? match.winner_score
                  : match.loser_score
                : match.winner_id === match.pair_a?.id
                  ? match.winner_score
                  : match.loser_score;
              const isWinner =
                match.status === "completed" &&
                (isPlayerInPairA
                  ? match.winner_id === match.pair_a?.id
                  : match.winner_id === match.pair_b?.id);
              const isCompleted = match.status === "completed" || match.status === "walkover";

              return (
                <div
                  key={match.id}
                  className="flex flex-col gap-2 py-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium capitalize wrap-anywhere">
                        {pairLabel(myPair)}
                      </p>
                      <span className="text-xs text-secondary">vs</span>
                      <p className="text-sm text-secondary capitalize wrap-anywhere">
                        {pairLabel(opponentPair)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap text-xs text-secondary">
                      <span>{match.round_id.name}</span>
                      {match.court && <span>· {match.court.name}</span>}
                      {match.completed_at && (
                        <span>· {intlFormatDate(new Date(match.completed_at), "en")}</span>
                      )}
                      {match.shuttles_used != null && <span>· {match.shuttles_used} shuttles</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 sm:shrink-0">
                    {isCompleted && myScore != null && opponentScore != null ? (
                      <span className="font-mono text-sm font-semibold">
                        {myScore} – {opponentScore}
                      </span>
                    ) : null}
                    <MatchStatusBadge status={match.status} isWinner={isWinner} />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-secondary text-sm">No matches found for this player.</p>
        )}
      </div>
    </>
  );
}

interface MatchStatusBadgeProps {
  status: string;
  isWinner: boolean;
}

function MatchStatusBadge({ status, isWinner }: MatchStatusBadgeProps) {
  if (status === "completed") {
    return isWinner ? (
      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[var(--color-success)]/10 text-[var(--color-success)]">
        Win
      </span>
    ) : (
      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[var(--color-error)]/10 text-[var(--color-error)]">
        Loss
      </span>
    );
  }
  if (status === "walkover") {
    return (
      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[var(--color-warning)]/10 text-[var(--color-warning)]">
        W/O
      </span>
    );
  }
  if (status === "ongoing") {
    return (
      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[var(--color-accent)]/10 text-[var(--color-accent)]">
        Live
      </span>
    );
  }
  return (
    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-secondary/10 text-secondary">
      Pending
    </span>
  );
}

interface SummaryCardProps {
  label: string;
  value: string;
  highlight?: boolean;
  tone?: "success";
}

function SummaryCard({ label, value, highlight = false, tone }: SummaryCardProps) {
  const color = highlight
    ? "text-[var(--color-error)]"
    : tone === "success"
      ? "text-[var(--color-success)]"
      : "";
  return (
    <div className="card p-4">
      <p className="text-xs text-secondary mb-1">{label}</p>
      <p className={`font-mono text-lg font-semibold ${color}`}>{value}</p>
    </div>
  );
}
