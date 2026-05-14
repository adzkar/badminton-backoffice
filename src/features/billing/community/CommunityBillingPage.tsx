import { Icon } from "@iconify/react";
import { Link } from "@tanstack/react-router";
import {
  useGetCommunitySummary,
  useGetCommunityOutstanding,
  useGetCommunityReceipts,
} from "@/services/billing";
import { storage, StorageKey } from "@/utils/storage";
import { Skeleton } from "@/components/loadingAnimation/Skeleton";
import { intlFormatDate } from "@/utils/date";

interface CommunityBillingPageProps {
  communityId: string;
}

function formatCurrency(amount: number | undefined | null) {
  return (amount ?? 0).toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
  });
}

function SectionHeader({ title, icon }: { title: string; icon: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <Icon icon={icon} className="w-5 h-5 text-[var(--color-accent)]" />
      <h2 className="font-display text-xl">{title}</h2>
    </div>
  );
}

export function CommunityBillingPage({ communityId }: CommunityBillingPageProps) {
  const tournamentId = storage.get(StorageKey.ActiveTournamentId) ?? "";

  const { data: summaryRes, isLoading: isLoadingSummary } = useGetCommunitySummary(
    tournamentId,
    communityId,
  );
  const { data: outstandingRes, isLoading: isLoadingOutstanding } = useGetCommunityOutstanding(
    tournamentId,
    communityId,
  );
  const { data: receiptsRes, isLoading: isLoadingReceipts } = useGetCommunityReceipts(
    tournamentId,
    communityId,
  );

  const summary = summaryRes?.data;
  const outstanding = outstandingRes?.data;
  const receipts = receiptsRes?.data;
  const communityName = summary?.community_name ?? outstanding?.community_name ?? "Community";

  return (
    <>
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-center gap-2 mb-1 text-sm text-secondary">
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
            <span className="capitalize">{communityName}</span>
          )}
        </div>
        <h1 className="font-display text-4xl capitalize">{communityName}</h1>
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
          </div>
        ) : (
          <p className="text-secondary text-sm">No summary available.</p>
        )}
      </div>

      {/* Outstanding Section */}
      <div className="mb-10">
        <SectionHeader title="Outstanding Charges" icon="lucide:alert-circle" />
        {isLoadingOutstanding ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-[var(--radius-md)]" />
            ))}
          </div>
        ) : outstanding && outstanding.players.length > 0 ? (
          <div className="space-y-4">
            {outstanding.players.map((player) => (
              <div key={player.player_id} className="card">
                <div className="flex items-center justify-between px-4 pt-3 pb-2">
                  <p className="font-medium capitalize">{player.player_name}</p>
                  <span className="font-mono text-sm font-semibold text-[var(--color-error)]">
                    {formatCurrency(player.total_outstanding)}
                  </span>
                </div>
                <div className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
                  {player.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between py-2.5 px-4">
                      <div>
                        <p className="text-sm capitalize">{item.description}</p>
                        <p className="text-xs text-secondary capitalize">{item.type}</p>
                      </div>
                      <span className="font-mono text-sm text-[var(--color-error)]">
                        {formatCurrency(item.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex items-center justify-end gap-2 pt-1">
              <span className="text-sm text-secondary">Total Community Outstanding</span>
              <span className="font-mono font-semibold text-[var(--color-error)]">
                {formatCurrency(outstanding.summary.total_outstanding_amount)}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-secondary text-sm">No outstanding charges.</p>
        )}
      </div>

      {/* Receipts Section */}
      <div className="mb-10">
        <SectionHeader title="Payment Receipts" icon="lucide:receipt" />
        {isLoadingReceipts ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-[var(--radius-md)]" />
            ))}
          </div>
        ) : receipts && receipts.players.length > 0 ? (
          <div className="space-y-4">
            {receipts.players.map((player) => (
              <div key={player.player_id} className="card">
                <div className="flex items-center justify-between px-4 pt-3 pb-2">
                  <p className="font-medium capitalize">{player.player_name}</p>
                  <span className="font-mono text-sm font-semibold text-[var(--color-success)]">
                    {formatCurrency(player.total_paid)}
                  </span>
                </div>
                <div className="divide-y divide-[var(--color-border)] border-t border-[var(--color-border)]">
                  {player.receipts.map((receipt) => (
                    <div
                      key={receipt.transaction_id}
                      className="flex items-center justify-between py-2.5 px-4"
                    >
                      <div>
                        <p className="text-sm capitalize">{receipt.item_type}</p>
                        <p className="text-xs text-secondary">
                          <span className="capitalize">{receipt.payment_method}</span>
                          {receipt.notes && <span> · {receipt.notes}</span>}
                        </p>
                      </div>
                      <div className="text-right">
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
            <div className="flex items-center justify-end gap-2 pt-1">
              <span className="text-sm text-secondary">Total Community Paid</span>
              <span className="font-mono font-semibold text-[var(--color-success)]">
                {formatCurrency(receipts.players.reduce((sum, p) => sum + p.total_paid, 0))}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-secondary text-sm">No payment receipts found.</p>
        )}
      </div>
    </>
  );
}

interface SummaryCardProps {
  label: string;
  value: string;
  highlight?: boolean;
}

function SummaryCard({ label, value, highlight = false }: SummaryCardProps) {
  return (
    <div className="card p-4">
      <p className="text-xs text-secondary mb-1">{label}</p>
      <p
        className={`font-mono text-lg font-semibold ${highlight ? "text-[var(--color-error)]" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
