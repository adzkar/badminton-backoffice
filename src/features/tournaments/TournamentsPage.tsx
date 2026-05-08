import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Icon } from "@iconify/react";
import { useGetTournaments } from "@/services/tournaments";
import { storage, StorageKey } from "@/utils/storage";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import type { Tournament, TournamentStatus } from "@/types/tournaments";

const STATUS_CONFIG: Record<TournamentStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "chip chip-neutral" },
  active: { label: "Active", className: "chip chip-success" },
  completed: { label: "Completed", className: "chip chip-primary" },
  cancelled: { label: "Cancelled", className: "chip chip-danger" },
};

function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function TournamentsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useGetTournaments({
    page,
    page_size: 10,
    search: search || undefined,
  });

  const tournaments = data?.data.items ?? [];
  const total = data?.data.total ?? 0;
  const totalPages = Math.ceil(total / 10);

  function handleEnter(tournament: Tournament) {
    storage.set(StorageKey.ActiveTournamentId, tournament.id);
    storage.set(StorageKey.ActiveTournamentName, tournament.name);
    navigate({ to: "/" });
  }

  return (
    <>
      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Tournaments</h1>
            <p className="text-secondary mt-2">Manage all tournaments across the system.</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
          >
            New Tournament
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 max-w-sm">
        <Input
          name="search"
          type="text"
          placeholder="Search tournaments..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          prefixIcon={<Icon icon="lucide:search" className="w-4 h-4" />}
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20 gap-3 text-secondary">
            <Icon icon="lucide:loader-circle" className="w-5 h-5 animate-spin" />
            <span>Loading tournaments...</span>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-20 gap-2 text-[var(--color-error)]">
            <Icon icon="lucide:alert-circle" className="w-8 h-8" />
            <p>Failed to load tournaments. Please try again.</p>
          </div>
        ) : tournaments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-2 text-secondary">
            <Icon icon="lucide:trophy" className="w-8 h-8 opacity-40" />
            <p>No tournaments found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border-primary)]">
                  <th className="text-left px-4 py-3 font-medium text-secondary">Name</th>
                  <th className="text-left px-4 py-3 font-medium text-secondary">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-secondary">Start Date</th>
                  <th className="text-left px-4 py-3 font-medium text-secondary">End Date</th>
                  <th className="text-left px-4 py-3 font-medium text-secondary">Reg. Fee</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {tournaments.map((t) => {
                  const statusCfg = STATUS_CONFIG[t.status];
                  return (
                    <tr
                      key={t.id}
                      className="border-b border-[var(--color-border-primary)] last:border-0 hover:bg-[var(--color-bg-secondary)] transition-colors duration-fast"
                    >
                      <td className="px-4 py-3 font-medium">{t.name}</td>
                      <td className="px-4 py-3">
                        <span className={statusCfg.className}>{statusCfg.label}</span>
                      </td>
                      <td className="px-4 py-3 text-secondary">{formatDate(t.started_at)}</td>
                      <td className="px-4 py-3 text-secondary">{formatDate(t.ended_at)}</td>
                      <td className="px-4 py-3 text-secondary">
                        {formatCurrency(t.registration_fee)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outlined"
                            color="primary"
                            size="small"
                            onClick={() => handleEnter(t)}
                            icon={<Icon icon="lucide:log-in" className="w-4 h-4" />}
                          >
                            Enter
                          </Button>
                          <Button
                            variant="text"
                            color="primary"
                            size="small"
                            icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
                            aria-label="Edit"
                          />
                          <Button
                            variant="text"
                            color="danger"
                            size="small"
                            icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                            aria-label="Delete"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--color-border-primary)]">
            <p className="text-sm text-secondary">
              Showing {(page - 1) * 10 + 1}–{Math.min(page * 10, total)} of {total}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outlined"
                color="primary"
                size="small"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                icon={<Icon icon="lucide:chevron-left" className="w-4 h-4" />}
                aria-label="Previous page"
              />
              <Button
                variant="outlined"
                color="primary"
                size="small"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                icon={<Icon icon="lucide:chevron-right" className="w-4 h-4" />}
                aria-label="Next page"
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
