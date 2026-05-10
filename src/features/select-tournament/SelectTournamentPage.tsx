import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Icon } from "@iconify/react";
import { useGetTournaments } from "@/services/tournaments";
import { storage, StorageKey } from "@/utils/storage";
import { TOURNAMENT_CHANGE_EVENT } from "@/constants/tournament";
import { Input } from "@/components/input/Input";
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

export function SelectTournamentPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const { data, isLoading, isError } = useGetTournaments({
    page: 1,
    page_size: 50,
    search: search || undefined,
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
    navigate({ to: "/" });
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex flex-col items-center justify-start px-4 py-16">
      {/* Header */}
      <div className="text-center mb-10 animate-shuttle-up">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--color-accent)] flex items-center justify-center mb-4 shadow-accent">
          <Icon icon="lucide:trophy" className="w-7 h-7 text-[var(--color-bg-primary)]" />
        </div>
        <h1 className="font-display text-3xl">Select Tournament</h1>
        <p className="text-secondary mt-2 max-w-sm mx-auto">
          Choose a tournament to manage. You can switch at any time from the header.
        </p>
      </div>

      {/* Search */}
      <div className="w-full max-w-2xl mb-6">
        <Input
          name="search"
          type="text"
          placeholder="Search your tournaments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          prefixIcon={<Icon icon="lucide:search" className="w-4 h-4" />}
        />
      </div>

      {/* Content */}
      <div className="w-full max-w-2xl">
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
            <p>No tournaments assigned to your account.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-shuttle-up">
            {tournaments.map((t) => (
              <TournamentCard key={t.id} tournament={t} onSelect={handleSelect} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
