import { Icon } from "@iconify/react";
import { Link } from "@tanstack/react-router";
import {
  useGetPlayerSummary,
  useGetPlayerOutstanding,
  useGetPlayerReceipts,
} from "@/services/billing";
import { storage, StorageKey } from "@/utils/storage";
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

function SectionHeader({ title, icon }: { title: string; icon: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <Icon icon={icon} className="w-5 h-5 text-[var(--color-accent)]" />
      <h2 className="font-display text-xl">{title}</h2>
    </div>
  );
}

export function PlayerBillingPage({ playerId }: PlayerBillingPageProps) {
  const tournamentId = storage.get(StorageKey.ActiveTournamentId) ?? "";

  const { data: summaryRes, isLoading: isLoadingSummary } = useGetPlayerSummary(
    tournamentId,
    playerId,
  );
  const { data: outstandingRes, isLoading: isLoadingOutstanding } = useGetPlayerOutstanding(
    tournamentId,
    playerId,
  );
  const { data: receipts, isLoading: isLoadingReceipts } = useGetPlayerReceipts(
    tournamentId,
    playerId,
  );

  const summary = summaryRes?.data;
  const outstanding = outstandingRes?.data;
  const playerName = summary?.player_name ?? outstanding?.player_name ?? "Player";

  return (
    <>
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-center gap-2 mb-1 text-sm text-secondary">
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
            <span className="capitalize">{playerName}</span>
          )}
        </div>
        <h1 className="font-display text-4xl capitalize">{playerName}</h1>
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
          </div>
        ) : (
          <p className="text-secondary text-sm">No summary available.</p>
        )}
      </div>

      {/* Outstanding Section */}
      <div className="mb-10">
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
              {outstanding.outstanding_items.map((item, i) => (
                <div key={i} className="flex items-center justify-between py-3 px-4">
                  <div>
                    <p className="text-sm font-medium capitalize">{item.description}</p>
                    <p className="text-xs text-secondary capitalize">{item.type}</p>
                  </div>
                  <span className="font-mono text-sm font-medium text-[var(--color-error)]">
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
      <div className="mb-10">
        <SectionHeader title="Payment Receipts" icon="lucide:receipt" />
        {isLoadingReceipts ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 rounded-[var(--radius-md)]" />
            ))}
          </div>
        ) : receipts && receipts.data.receipts.length > 0 ? (
          <div className="card divide-y divide-[var(--color-border)]">
            {receipts.data.receipts.map((receipt) => {
              return (
                <div
                  key={receipt.transaction_id}
                  className="flex items-center justify-between py-3 px-4"
                >
                  <div>
                    <p className="text-sm font-medium capitalize">{receipt.type}</p>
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
              );
            })}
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
