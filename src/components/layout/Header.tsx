import { Icon } from "@iconify/react";
import classNames from "classnames";
import { Button } from "@/components/button/Button";
import { Select } from "@/components/input/Select";
import { useGetTournaments } from "@/services/tournaments";
import { storage, StorageKey } from "@/utils/storage";
import { useEffect, useMemo, useState } from "react";
import type { Tournament } from "@/types/tournaments";

interface HeaderProps {
  onMenuToggle?: () => void;
  sidebarCollapsed?: boolean;
}

export const Header = ({ onMenuToggle, sidebarCollapsed }: HeaderProps) => {
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>(
    () => storage.get(StorageKey.ActiveTournamentId) ?? "",
  );

  const { data: tournamentsData, isLoading } = useGetTournaments({
    page: 1,
    page_size: 50,
  });

  const tournamentOptions = useMemo(() => {
    const items = tournamentsData?.data?.items ?? [];
    return items.map((tournament: Tournament) => ({
      value: tournament.id,
      label: tournament.name,
    }));
  }, [tournamentsData]);

  const handleTournamentChange = (value: string) => {
    const selectedTournament = tournamentOptions.find((opt) => opt.value === value);
    if (selectedTournament) {
      storage.set(StorageKey.ActiveTournamentId, selectedTournament.value);
      storage.set(StorageKey.ActiveTournamentName, selectedTournament.label);
      setSelectedTournamentId(selectedTournament.value);
    }
  };

  useEffect(() => {
    const storedId = storage.get(StorageKey.ActiveTournamentId);
    if (storedId && storedId !== selectedTournamentId) {
      setSelectedTournamentId(storedId);
    }
  }, []);

  return (
    <header
      className={classNames(
        "nav-header fixed top-0 left-0 right-0 z-[var(--z-sticky)] h-[var(--header-height)]",
        "lg:pl-[var(--sidebar-width)]",
        sidebarCollapsed && "lg:pl-[var(--sidebar-collapsed-width)]",
      )}
    >
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        {/* Left section */}
        <div className="flex items-center gap-4">
          {/* Mobile menu button */}
          <Button
            variant="text"
            color="primary"
            size="small"
            onClick={onMenuToggle}
            className="lg:hidden"
            icon={<Icon icon="lucide:menu" className="w-5 h-5" />}
            aria-label="Toggle menu"
          />

          {/* Tournament Selector */}
          <Select<string>
            name="tournament-selector"
            value={selectedTournamentId}
            options={tournamentOptions}
            onChange={handleTournamentChange}
            isLoading={isLoading}
            placeholder="Select tournament"
            prefixIcon={<Icon icon="lucide:trophy" className="w-4 h-4" />}
            className="w-64"
            size="sm"
          />
        </div>

        {/* Right section */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <div className="relative">
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:bell" className="w-5 h-5" />}
            />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--color-error)] rounded-full animate-live" />
          </div>

          {/* Settings */}
          <Button
            variant="text"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:settings" className="w-5 h-5" />}
          />
        </div>
      </div>
    </header>
  );
};
