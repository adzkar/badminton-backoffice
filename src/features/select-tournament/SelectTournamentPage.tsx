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
import { INTL_LOCALE, useLocale, useMessages, type Locale } from "@/i18n/locale";
import { LocaleScope } from "@/i18n/LocaleProvider";
import { shell } from "@/i18n/messages/shell";

const STATUS_CONFIG: Record<TournamentStatus, { dot: string; badge: string }> = {
  draft: { dot: "bg-[var(--color-text-muted)]", badge: "chip chip-neutral" },
  upcoming: { dot: "bg-[var(--color-info)]", badge: "chip chip-info" },
  active: { dot: "bg-[var(--color-success)] animate-live", badge: "chip chip-success" },
  completed: { dot: "bg-[var(--color-accent)]", badge: "chip chip-primary" },
  cancelled: { dot: "bg-[var(--color-error)]", badge: "chip chip-danger" },
};

function formatDate(value: string | null, locale: Locale): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(INTL_LOCALE[locale], {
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
  const { locale } = useLocale();
  const t = useMessages(shell).picker;
  const cfg = STATUS_CONFIG[tournament.status] ?? {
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
        <span className={cfg.badge}>{t.status[tournament.status] ?? tournament.status}</span>
      </div>

      {/* Name */}
      <h3 className="font-semibold text-base mb-1 group-hover:text-[var(--color-accent)] transition-colors duration-fast">
        {tournament.name}
      </h3>

      {/* Dates */}
      <div className="flex items-center gap-1.5 text-xs text-secondary mb-4">
        <Icon icon="lucide:calendar" className="w-3.5 h-3.5" />
        <span>
          {formatDate(tournament.started_at, locale)} – {formatDate(tournament.ended_at, locale)}
        </span>
      </div>

      {/* Live indicator */}
      {tournament.status === "active" && (
        <div className="flex items-center gap-1.5 text-xs text-[var(--color-success)]">
          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
          {t.liveNow}
        </div>
      )}

      {/* Enter hint */}
      <div className="flex items-center gap-1 mt-3 text-xs text-[var(--color-accent)] opacity-0 group-hover:opacity-100 transition-opacity duration-fast">
        <span>{t.enter}</span>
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
  const t = useMessages(shell).picker;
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
    // The tournament form is not translated yet.
    return (
      <LocaleScope locale="en">
        <CreateTournament isOpen onClose={() => setIsCreateOpen(false)} />
      </LocaleScope>
    );
  }

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={t.title}
      className="max-w-4xl w-full max-h-[80vh] overflow-y-auto"
      containerClassName="w-full max-w-4xl mx-4"
      disableClickOutside
    >
      {/* Description */}
      <p className="text-secondary mb-6">{t.description}</p>

      {/* Search */}
      <div className="mb-6">
        <Input
          ref={searchInput}
          name="tournament-picker-search"
          type="text"
          label={t.searchLabel}
          placeholder={t.searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          prefixIcon={<Icon icon="lucide:search" className="w-4 h-4" />}
        />
      </div>

      {/* Content */}
      {isLoading || searchTerm !== querySearch ? (
        <div role="status" className="flex items-center justify-center py-8 gap-3 text-secondary">
          <Icon icon="lucide:loader-circle" className="w-5 h-5 animate-spin" />
          <span>{t.loading}</span>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center py-8 gap-3 text-center text-error">
          <Icon icon="lucide:alert-circle" className="w-8 h-8" />
          <p role="status">{t.loadFailed}</p>
          <Button variant="outlined" isLoading={isFetching} onClick={() => void refetch()}>
            {t.retry}
          </Button>
        </div>
      ) : tournaments.length === 0 ? (
        <div className="flex flex-col items-center py-8 gap-3 text-center text-secondary">
          <Icon icon="lucide:trophy" className="w-8 h-8 opacity-40" />
          {querySearch ? (
            <>
              <p role="status">{t.noMatches}</p>
              <Button
                variant="outlined"
                onClick={() => {
                  setSearch("");
                  searchInput.current?.focus();
                }}
              >
                {t.clearSearch}
              </Button>
            </>
          ) : canCreate ? (
            <>
              <p role="status">{t.emptyCanCreate}</p>
              <Button onClick={() => setIsCreateOpen(true)}>{t.create}</Button>
            </>
          ) : (
            <p role="status">{t.notAssigned}</p>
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
