import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { Link } from "@tanstack/react-router";
import {
  useGetCommunitySummary,
  useGetCommunityOutstanding,
  useGetCommunityReceipts,
} from "@/services/billing";
import { useGetMatches } from "@/services/matches";
import type { MatchListItem } from "@/types/matches";
import { Skeleton } from "@/components/loadingAnimation/Skeleton";
import { intlFormatDate } from "@/utils/date";
import { Pagination } from "@/components/pagination/Pagination";
import type { PageSizeType } from "@/components/pagination/type";

interface CommunityBillingPageProps {
  communityId: string;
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
 * Billing detail for one community (`communityId` from the URL): outstanding amounts, summary and receipts.
 *
 * Route: `/billing/communities/$communityId` (see `docs/map/routes.md`).
 * Services: `communities`, `billing`, `matches`.
 *
 * Outstanding and receipts are paged per player (API max 100 per page); their
 * totals come from the server `summary`, which covers every player. Never sum
 * the visible page. Pagination follows `pagination.total_items` (not the rows
 * on the current page) and out-of-range pages clamp back into range. Matches
 * tolerate unseeded pairs/players.
 */
export function CommunityBillingPage({ communityId }: CommunityBillingPageProps) {
  const tournamentId = useActiveTournament();
  const [outstandingPage, setOutstandingPage] = useState(1);
  const [outstandingPageSize, setOutstandingPageSize] = useState<PageSizeType>(25);
  const [receiptsPage, setReceiptsPage] = useState(1);
  const [receiptsPageSize, setReceiptsPageSize] = useState<PageSizeType>(25);

  const { data: summaryRes, isLoading: isLoadingSummary } = useGetCommunitySummary(
    tournamentId,
    communityId,
  );
  const { data: outstandingRes, isLoading: isLoadingOutstanding } = useGetCommunityOutstanding(
    tournamentId,
    communityId,
    { page: outstandingPage, page_size: outstandingPageSize },
  );
  const { data: receiptsRes, isLoading: isLoadingReceipts } = useGetCommunityReceipts(
    tournamentId,
    communityId,
    { page: receiptsPage, page_size: receiptsPageSize },
  );
  const { data: matchesRes, isLoading: isLoadingMatches } = useGetMatches(tournamentId, {
    community_id: communityId,
    all: true,
  });

  const summary = summaryRes?.data;
  const outstanding = outstandingRes?.data;
  const receipts = receiptsRes?.data;
  const allMatches = matchesRes?.data.items ?? [];
  const totalMatches = matchesRes?.data.total ?? 0;

  const matchesByPlayer = allMatches.reduce<
    Record<string, { name: string; matches: MatchListItem[] }>
  >((acc, match) => {
    const communityPlayers = [
      match.pair_a?.player_1,
      match.pair_a?.player_2,
      match.pair_b?.player_1,
      match.pair_b?.player_2,
    ].filter((p): p is NonNullable<typeof p> => !!p && p.community?.id === communityId);
    communityPlayers.forEach((p) => {
      if (!acc[p.id]) acc[p.id] = { name: p.name, matches: [] };
      if (!acc[p.id].matches.find((m) => m.id === match.id)) {
        acc[p.id].matches.push(match);
      }
    });
    return acc;
  }, {});

  const communityName = summary?.community_name ?? outstanding?.community_name ?? "";

  useEffect(() => {
    if (!outstanding) return;
    const lastPage = Math.max(1, outstanding.pagination.total_pages);
    if (outstandingPage > lastPage) setOutstandingPage(lastPage);
  }, [outstanding, outstandingPage]);

  useEffect(() => {
    if (!receipts) return;
    const lastPage = Math.max(1, receipts.pagination.total_pages);
    if (receiptsPage > lastPage) setReceiptsPage(lastPage);
  }, [receipts, receiptsPage]);

  return (
    <>
      <div className="mb-8 animate-shuttle-up">
        <div className="flex flex-wrap items-center gap-2 mb-1 text-sm text-secondary">
          <Link
            to="/billing/communities"
            className="hover:text-[var(--color-accent)] transition-colors"
          >
            Billing
          </Link>
          <Icon icon="lucide:chevron-right" className="w-3.5 h-3.5" />
          <Link
            to="/billing/communities"
            className="hover:text-[var(--color-accent)] transition-colors"
          >
            Communities
          </Link>
          <Icon icon="lucide:chevron-right" className="w-3.5 h-3.5" />
          {isLoadingSummary ? (
            <Skeleton className="h-4 w-24" />
          ) : (
            <span className="capitalize wrap-anywhere">{communityName}</span>
          )}
        </div>
        {isLoadingSummary ? (
          <Skeleton className="h-10 w-48 mt-1" />
        ) : (
          <h1 className="font-display text-4xl capitalize wrap-anywhere">{communityName}</h1>
        )}
        <p className="text-secondary mt-2">Billing overview for this community.</p>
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
            <SummaryCard label="Total Players" value={String(summary.summary.total_players)} />
            <SummaryCard
              label="Registration Fees"
              value={formatCurrency(summary.summary.registration_fees.total_required)}
            />
            <SummaryCard
              label="Shuttle Deposits"
              value={formatCurrency(summary.summary.shuttle_deposits.total_deposits_paid)}
            />
            <SummaryCard
              label="Shuttle Usage"
              value={formatCurrency(summary.summary.shuttle_deposits.total_deposits_used)}
            />
            <SummaryCard
              label="Total Paid"
              value={formatCurrency(summary.summary.overall_balance.total_paid)}
            />
            <SummaryCard
              label="Outstanding Balance"
              value={formatCurrency(summary.summary.overall_balance.total_outstanding)}
              highlight={(summary.summary.overall_balance.total_outstanding ?? 0) > 0}
            />
            {summary.summary.shuttle_deposits.total_overflow_payments > 0 && (
              <SummaryCard
                label="Shuttle Overflow Payments"
                value={formatCurrency(summary.summary.shuttle_deposits.total_overflow_payments)}
              />
            )}
            {summary.summary.overall_balance.total_credit > 0 && (
              <SummaryCard
                label="Credit (Overpaid)"
                value={formatCurrency(summary.summary.overall_balance.total_credit)}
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
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-[var(--radius-md)]" />
              ))}
            </div>
          ) : outstanding && outstanding.pagination.total_items > 0 ? (
            <div className="space-y-4">
              {outstanding.players.map((player) => (
                <div key={player.player_id} className="card">
                  <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
                    <p className="min-w-0 font-medium capitalize wrap-anywhere">
                      {player.player_name}
                    </p>
                    <div className="shrink-0 text-right">
                      <span className="font-mono text-sm font-semibold text-[var(--color-error)]">
                        {formatCurrency(player.total_outstanding)}
                      </span>
                      <CreditNote amount={player.total_credit} />
                    </div>
                  </div>
                  <div className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
                    {player.items.map((item) => (
                      <div
                        key={`${item.type}-${item.description}`}
                        className="flex items-center justify-between gap-4 py-2.5 px-4"
                      >
                        <div className="min-w-0">
                          <p className="text-sm capitalize wrap-anywhere">{item.description}</p>
                          <p className="text-xs text-secondary capitalize">
                            {item.type}
                            {item.due_date && (
                              <span className="ml-1">
                                · due {intlFormatDate(new Date(item.due_date), "en")}
                              </span>
                            )}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-sm text-[var(--color-error)]">
                          {formatCurrency(item.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {outstanding.players.length === 0 && (
                <p className="text-secondary text-sm">No players on this page.</p>
              )}
              <div className="flex items-center justify-end gap-2 pt-1">
                <span className="text-sm text-secondary">Total Community Outstanding</span>
                <span className="font-mono font-semibold text-[var(--color-error)]">
                  {formatCurrency(outstanding.summary.total_outstanding_amount)}
                </span>
              </div>
              <Pagination
                name="community-outstanding"
                total={outstanding.pagination.total_items}
                currentPage={outstandingPage}
                onChangeCurrentPage={setOutstandingPage}
                pageSize={outstandingPageSize}
                onChangePageSize={(size) => {
                  setOutstandingPageSize(size);
                  setOutstandingPage(1);
                }}
                hideOnOnePage
              />
            </div>
          ) : (
            <p className="text-secondary text-sm">No outstanding charges.</p>
          )}
        </div>

        {/* Receipts Section */}
        <div>
          <SectionHeader title="Payment Receipts" icon="lucide:receipt" />
          {isLoadingReceipts ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-[var(--radius-md)]" />
              ))}
            </div>
          ) : receipts && receipts.pagination.total_items > 0 ? (
            <div className="space-y-4">
              {receipts.players.map((player) => (
                <div key={player.player_id} className="card">
                  <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
                    <p className="min-w-0 font-medium capitalize wrap-anywhere">
                      {player.player_name}
                    </p>
                    <div className="shrink-0 text-right">
                      <span className="font-mono text-sm font-semibold text-[var(--color-success)]">
                        {formatCurrency(player.total_paid)}
                      </span>
                      <CreditNote amount={player.total_credit} />
                    </div>
                  </div>
                  <div className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
                    {player.receipts.map((receipt) => (
                      <div
                        key={receipt.transaction_id}
                        className="flex items-center justify-between gap-4 py-2.5 px-4"
                      >
                        <div className="min-w-0">
                          <p className="text-sm capitalize">{receipt.type}</p>
                          <p className="text-xs text-secondary">
                            <span className="capitalize">{receipt.payment_method}</span>
                            {receipt.notes && (
                              <span className="wrap-anywhere"> · {receipt.notes}</span>
                            )}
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
                </div>
              ))}
              {receipts.players.length === 0 && (
                <p className="text-secondary text-sm">No players on this page.</p>
              )}
              <div className="flex items-center justify-end gap-2 pt-1">
                <span className="text-sm text-secondary">Total Community Paid</span>
                <span className="font-mono font-semibold text-[var(--color-success)]">
                  {formatCurrency(receipts.summary.total_paid_amount)}
                </span>
              </div>
              {receipts.summary.total_credit_amount > 0 && (
                <div className="flex items-center justify-end gap-2">
                  <span className="text-sm text-secondary">Total Community Credit</span>
                  <span className="font-mono font-semibold text-[var(--color-success)]">
                    {formatCurrency(receipts.summary.total_credit_amount)}
                  </span>
                </div>
              )}
              <Pagination
                name="community-receipts"
                total={receipts.pagination.total_items}
                currentPage={receiptsPage}
                onChangeCurrentPage={setReceiptsPage}
                pageSize={receiptsPageSize}
                onChangePageSize={(size) => {
                  setReceiptsPageSize(size);
                  setReceiptsPage(1);
                }}
                hideOnOnePage
              />
            </div>
          ) : (
            <p className="text-secondary text-sm">No payment receipts found.</p>
          )}
        </div>
      </div>
      {/* Matches Section */}
      <div className="mb-10">
        <SectionHeader title="Matches" icon="lucide:swords" />
        {totalMatches > allMatches.length && (
          <p className="text-secondary text-sm mb-3">
            Showing the first {allMatches.length} of {totalMatches} matches.
          </p>
        )}
        {isLoadingMatches ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-[var(--radius-md)]" />
            ))}
          </div>
        ) : Object.keys(matchesByPlayer).length > 0 ? (
          <div className="space-y-4">
            {Object.entries(matchesByPlayer).map(([playerId, { name, matches }]) => (
              <div key={playerId} className="card">
                <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-2">
                  <p className="min-w-0 font-medium capitalize wrap-anywhere">{name}</p>
                  <span className="text-xs text-secondary">
                    {matches.length} match{matches.length !== 1 ? "es" : ""}
                  </span>
                </div>
                <div className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
                  {matches.map((match) => {
                    const isPlayerInPairA =
                      match.pair_a?.player_1?.id === playerId ||
                      match.pair_a?.player_2?.id === playerId;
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
                        className="flex flex-col gap-2 py-2.5 px-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap text-sm">
                            <span className="font-medium capitalize wrap-anywhere">
                              {pairLabel(myPair)}
                            </span>
                            <span className="text-xs text-secondary">vs</span>
                            <span className="text-secondary capitalize wrap-anywhere">
                              {pairLabel(opponentPair)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap text-xs text-secondary">
                            <span>{match.round_id.name}</span>
                            {match.court && <span>· {match.court.name}</span>}
                            {match.completed_at && (
                              <span>· {intlFormatDate(new Date(match.completed_at), "en")}</span>
                            )}
                            {match.shuttles_used != null && (
                              <span>· {match.shuttles_used} shuttles</span>
                            )}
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
              </div>
            ))}
          </div>
        ) : (
          <p className="text-secondary text-sm">No matches found for this community.</p>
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

/** Overpayment for one player; renders nothing when the credit is zero. */
function CreditNote({ amount }: { amount: number }) {
  if (amount <= 0) return null;
  return <p className="text-xs text-[var(--color-success)]">credit {formatCurrency(amount)}</p>;
}
