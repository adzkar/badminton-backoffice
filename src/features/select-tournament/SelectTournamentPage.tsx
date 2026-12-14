import { useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useGetProfile } from "@/services/auth";
import { useGetTournaments } from "@/services/tournaments";
import { storage, StorageKey } from "@/utils/storage";
import { ROLES } from "@/constants/auth";
import { TOURNAMENT_CHANGE_EVENT } from "@/constants/tournament";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { Dialog } from "@/components/dialog";
import { CreateTournament } from "@/features/tournaments/CreateTournament";
import { useDebounce } from "@/hooks/useDebounce";
import type { Tournament, TournamentStatus } from "@/types/tournaments";

const STATUS_CONFIG: Record<TournamentStatus, { label: string; dot: string; badge: string }> = {
  draft: {
    label: "Draft",
    dot: "bg-[var(--color-text-muted)]",
    badge: "chip chip-neutral",
  },
  upcoming: {
    label: "Upcoming",
    dot: "bg-[var(--color-info)]",
    badge: "chip chip-info",
  },
  active: {
    label: "Active",
    dot: "bg-[var(--color-success)] animate-live",
    badge: "chip chip-success",
  },
  completed: {
    label: "Completed",
    dot: "bg-[var(--color-accent)]",
    badge: "chip chip-primary",
  },
  cancelled: {
    label: "Cancelled",
    dot: "bg-[var(--color-error)]",
    badge: "chip chip-danger",
  },
};

function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function TournamentCard({
  tournament,
  onSelect,
}: {
  tournament: Tournament;
  onSelect: (t: Tournament) => void;
}) {
  const cfg = STATUS_CONFIG[tournament.status] ?? {
    label: tournament.status,
    dot: "bg-[var(--color-text-muted)]",
    badge: "chip chip-neutral",
  };

  return (
    <button
      onClick={() => onSelect(tournament)}
      className="card card-loose text-left w-full hover:border-[var(--color-accent)] hover:shadow-accent transition-all duration-normal group cursor-pointer"
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 flex items-center justify-center flex-shrink-0 group-hover:bg-[var(--color-accent)]/20 transition-colors duration-fast">
          <Icon icon="lucide:trophy" className="w-5 h-5 text-[var(--color-accent)]" />
        </div>
        <span className={cfg.badge}>{cfg.label}</span>
      </div>

      {/* Name */}
      <h3 className="font-semibold text-base mb-1 group-hover:text-[var(--color-accent)] transition-colors duration-fast">
        {tournament.name}
      </h3>

      {/* Dates */}
      <div className="flex items-center gap-1.5 text-xs text-secondary mb-4">
        <Icon icon="lucide:calendar" className="w-3.5 h-3.5" />
        <span>
          {formatDate(tournament.started_at)} – {formatDate(tournament.ended_at)}
        </span>
      </div>

      {/* Live indicator */}
      {tournament.status === "active" && (
        <div className="flex items-center gap-1.5 text-xs text-[var(--color-success)]">
          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
          Live now
        </div>
      )}

      {/* Enter hint */}
      <div className="flex items-center gap-1 mt-3 text-xs text-[var(--color-accent)] opacity-0 group-hover:opacity-100 transition-opacity duration-fast">
        <span>Enter tournament</span>
        <Icon icon="lucide:arrow-right" className="w-3.5 h-3.5" />
      </div>
    </button>
  );
}

type SelectTournamentDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

/**
 * First-run tournament picker. Keeps search and recovery actions available until the
 * user selects a tournament or closes the picker. Superadmins can create the first tournament.
 */
export function SelectTournamentDialog({ isOpen, onClose }: SelectTournamentDialogProps) {
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const searchTerm = search.trim();
  const debouncedSearch = useDebounce(searchTerm);
  const querySearch = searchTerm ? debouncedSearch : "";
  const { data: profile } = useGetProfile();
  const canCreate = profile?.data.roles.includes(ROLES.SUPERADMIN) ?? false;

  const { data, isLoading, isError, isFetching, refetch } = useGetTournaments({
    all: true,
    search: querySearch || undefined,
  });

  const tournaments = data?.data?.items ?? [];

  function handleSelect(tournament: Tournament) {
    storage.set(StorageKey.ActiveTournamentId, tournament.id);
    storage.set(StorageKey.ActiveTournamentName, tournament.name);
    window.dispatchEvent(
      new CustomEvent(TOURNAMENT_CHANGE_EVENT, {
        detail: { tournamentId: tournament.id },
      }),
    );
    onClose();
  }

  if (isOpen && canCreate && isCreateOpen) {
    return <CreateTournament isOpen onClose={() => setIsCreateOpen(false)} />;
  }

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Select Tournament"
      className="max-w-4xl w-full max-h-[80vh] overflow-y-auto"
      containerClassName="w-full max-w-4xl mx-4"
      disableClickOutside
    >
      {/* Description */}
      <p className="text-secondary mb-6">
        Choose a tournament to manage. You can switch at any time from the header.
      </p>

      {/* Search */}
      <div className="mb-6">
        <Input
          ref={searchInput}
          name="tournament-picker-search"
          type="text"
          label="Search tournaments"
          placeholder="Search your tournaments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          prefixIcon={<Icon icon="lucide:search" className="w-4 h-4" />}
        />
      </div>

      {/* Content */}
      {isLoading || searchTerm !== querySearch ? (
        <div role="status" className="flex items-center justify-center py-8 gap-3 text-secondary">
          <Icon icon="lucide:loader-circle" className="w-5 h-5 animate-spin" />
          <span>Loading tournaments...</span>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center py-8 gap-3 text-center text-error">
          <Icon icon="lucide:alert-circle" className="w-8 h-8" />
          <p role="status">Failed to load tournaments. Please try again.</p>
          <Button variant="outlined" isLoading={isFetching} onClick={() => void refetch()}>
            Retry
          </Button>
        </div>
      ) : tournaments.length === 0 ? (
        <div className="flex flex-col items-center py-8 gap-3 text-center text-secondary">
          <Icon icon="lucide:trophy" className="w-8 h-8 opacity-40" />
          {querySearch ? (
            <>
              <p role="status">No tournaments match your search.</p>
              <Button
                variant="outlined"
                onClick={() => {
                  setSearch("");
                  searchInput.current?.focus();
                }}
              >
                Clear search
              </Button>
            </>
          ) : canCreate ? (
            <>
              <p role="status">No tournaments are available. Create a tournament to get started.</p>
              <Button onClick={() => setIsCreateOpen(true)}>New Tournament</Button>
            </>
          ) : (
            <p role="status">
              No tournaments are assigned to your account. Ask a superadmin to assign you to a
              tournament.
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {tournaments.map((t) => (
            <TournamentCard key={t.id} tournament={t} onSelect={handleSelect} />
          ))}
        </div>
      )}
    </Dialog>
  );
}
