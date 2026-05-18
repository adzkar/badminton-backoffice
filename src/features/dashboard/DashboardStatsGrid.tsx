import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { useQueryClient } from "@tanstack/react-query";
import { useGetTournaments } from "@/services/tournaments";
import { useGetMatches } from "@/services/matches";
import { useGetRegistrationSummary } from "@/services/player-registration";
import { storage, StorageKey } from "@/utils/storage";
import { TOURNAMENT_CHANGE_EVENT } from "@/constants/tournament";

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  trend?: string;
  isLoading: boolean;
}

function StatCard({ icon, label, value, trend, isLoading }: StatCardProps) {
  return (
    <div className="card card-interactive hover-lift p-6">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-[var(--color-accent)]/10 flex items-center justify-center">
          <Icon icon={icon} className="w-5 h-5 text-[var(--color-accent)]" />
        </div>
        {trend && (
          <span className="text-xs text-tertiary bg-[var(--color-bg-tertiary)] px-2 py-1 rounded">
            {isLoading ? "..." : trend}
          </span>
        )}
      </div>
      <div className="mt-4">
        {isLoading ? (
          <div className="h-9 w-16 rounded bg-[var(--color-bg-tertiary)] animate-pulse" />
        ) : (
          <p className="font-display text-3xl">{value}</p>
        )}
        <p className="text-sm text-secondary mt-1">{label}</p>
      </div>
    </div>
  );
}

function formatToday(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function DashboardStatsGrid() {
  const queryClient = useQueryClient();
  const [tournamentId, setTournamentId] = useState(
    () => storage.get(StorageKey.ActiveTournamentId) ?? "",
  );
  const today = formatToday();

  useEffect(() => {
    const handleTournamentChange = (e: CustomEvent) => {
      const newId = e.detail?.tournamentId ?? "";
      setTournamentId(newId);
      queryClient.invalidateQueries({ queryKey: ["tournaments"] });
    };
    window.addEventListener(TOURNAMENT_CHANGE_EVENT as any, handleTournamentChange);
    return () => window.removeEventListener(TOURNAMENT_CHANGE_EVENT as any, handleTournamentChange);
  }, [queryClient]);

  const { data: tournamentsData, isLoading: tournamentsLoading } = useGetTournaments({
    page: 1,
    page_size: 1,
  });

  const { data: registrationData, isLoading: registrationLoading } =
    useGetRegistrationSummary(tournamentId);

  const { data: matchesTodayData, isLoading: matchesTodayLoading } = useGetMatches(tournamentId, {
    page: 1,
    page_size: 1,
    date: today,
  });

  const { data: completedData, isLoading: completedLoading } = useGetMatches(tournamentId, {
    page: 1,
    page_size: 1,
    status: "completed",
  });

  const totalTournaments = tournamentsData?.data.total ?? 0;
  const registeredPlayers = registrationData?.data?.registered ?? 0;
  const totalPlayers = registrationData?.data?.total_players ?? 0;
  const registrationRate = registrationData?.data?.registration_rate ?? 0;
  const matchesToday = matchesTodayData?.data.total ?? 0;
  const completedMatches = completedData?.data.total ?? 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
      <StatCard
        icon="lucide:trophy"
        label="Total Tournaments"
        value={String(totalTournaments)}
        isLoading={tournamentsLoading}
      />
      <StatCard
        icon="lucide:users"
        label="Registered Players"
        value={`${registeredPlayers} / ${totalPlayers}`}
        trend={`${Math.round(registrationRate)}% registered`}
        isLoading={registrationLoading}
      />
      <StatCard
        icon="lucide:swords"
        label="Matches Today"
        value={String(matchesToday)}
        isLoading={matchesTodayLoading}
      />
      <StatCard
        icon="lucide:check-circle"
        label="Completed Matches"
        value={String(completedMatches)}
        isLoading={completedLoading}
      />
    </div>
  );
}
