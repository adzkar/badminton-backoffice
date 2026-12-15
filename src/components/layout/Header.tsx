import { Icon } from "@iconify/react";
import classNames from "classnames";
import { Button } from "@/components/button/Button";
import { Select } from "@/components/input/Select";
import { useTournamentsInfinite } from "@/services/tournaments/useTournamentsInfinite";
import { storage, StorageKey } from "@/utils/storage";
import { TOURNAMENT_CHANGE_EVENT } from "@/constants/tournament";
import { useMemo, useState } from "react";
import type { Tournament } from "@/types/tournaments";
import { useDebounce } from "@/hooks/useDebounce";
import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMessages } from "@/i18n/locale";
import { shell } from "@/i18n/messages/shell";
import { LanguageSelector } from "./LanguageSelector";

interface HeaderProps {
  onMenuToggle?: () => void;
  sidebarCollapsed?: boolean;
}

export const Header = ({ onMenuToggle, sidebarCollapsed }: HeaderProps) => {
  const selectedTournamentId = useActiveTournament();
  const t = useMessages(shell);

  const [tournamentSearch, setTournamentSearch] = useState("");
  const debouncedTournamentSearch = useDebounce(tournamentSearch, 300);

  const { tournaments, isLoading, isLoadingMore, hasMore, loadMore } = useTournamentsInfinite({
    search: debouncedTournamentSearch,
    limit: 20,
  });

  const selectedTournamentName = storage.get(StorageKey.ActiveTournamentName);

  const tournamentOptions = useMemo(() => {
    const options = tournaments.map((tournament: Tournament) => ({
      value: tournament.id,
      label: tournament.name,
    }));

    if (
      !selectedTournamentId ||
      !selectedTournamentName ||
      options.some((option) => option.value === selectedTournamentId)
    ) {
      return options;
    }

    return [{ value: selectedTournamentId, label: selectedTournamentName }, ...options];
  }, [tournaments, selectedTournamentId, selectedTournamentName]);

  const handleTournamentChange = (value: string) => {
    const selectedTournament = tournamentOptions.find((opt) => opt.value === value);
    if (selectedTournament) {
      storage.set(StorageKey.ActiveTournamentId, selectedTournament.value);
      storage.set(StorageKey.ActiveTournamentName, selectedTournament.label);
      window.dispatchEvent(
        new CustomEvent(TOURNAMENT_CHANGE_EVENT, {
          detail: { tournamentId: selectedTournament.value },
        }),
      );
    }
  };

  return (
    <header
      className={classNames(
        "nav-header fixed top-0 left-0 right-0 z-[var(--z-sticky)] h-[var(--header-height)]",
        "lg:pl-[var(--sidebar-width)]",
        sidebarCollapsed && "lg:pl-[var(--sidebar-collapsed-width)]",
      )}
    >
      <div className="flex items-center justify-between gap-2 h-full px-4 lg:px-6">
        {/* Left section */}
        <div className="flex items-center gap-4 max-md:min-w-0 max-md:flex-1">
          {/* Mobile menu button */}
          <Button
            variant="text"
            color="primary"
            size="small"
            onClick={onMenuToggle}
            className="lg:hidden"
            icon={<Icon icon="lucide:menu" className="w-5 h-5" />}
            aria-label={t.toggleMenu}
          />

          {/* Tournament Selector */}
          <Select<string>
            name="tournament-selector"
            value={selectedTournamentId}
            options={tournamentOptions}
            onChange={handleTournamentChange}
            isLoading={isLoading}
            placeholder={t.selectTournament}
            prefixIcon={<Icon icon="lucide:trophy" className="w-4 h-4" />}
            className="w-64 max-md:min-w-0"
            size="sm"
            isSearchable
            onSearch={setTournamentSearch}
            onLoadMore={loadMore}
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
          />
        </div>

        <LanguageSelector />
      </div>
    </header>
  );
};
