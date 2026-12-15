import { createFileRoute } from "@tanstack/react-router";
import { LastUpdated } from "@/components/lastUpdated/LastUpdated";
import { useActiveTournament } from "@/hooks/useActiveTournament";
import { queryKeys as courtQueryKeys } from "@/services/courts";
import { queryKeys as matchQueryKeys } from "@/services/matches";
import { DashboardStatsGrid } from "./DashboardStatsGrid";
import { DashboardRecentMatches, RECENT_MATCHES_QUERY } from "./DashboardRecentMatches";
import { DashboardQuickActions } from "./DashboardQuickActions";
import { COURTS_QUERY, DashboardCourtStatus, ONGOING_MATCHES_QUERY } from "./DashboardCourtStatus";

export const Route = createFileRoute("/_authenticated/")({
  component: DashboardPage,
});

/**
 * Landing page for the active tournament: stats grid, live court status, recent matches and quick actions.
 *
 * Route: `/` (see `docs/map/routes.md`).
 * Services: `auth`, `courts`, `matches`, `tournaments`, `player-registration`, `players`, `communities`.
 *
 * Court status and recent matches poll (`live`); the "Last updated" label covers only those
 * queries. The stats grid is not polled, so adding its keys would leave the label stale.
 */
export function DashboardPage() {
  const tournamentId = useActiveTournament();

  return (
    <>
      {/* Welcome Section */}
      <div className="mb-8 flex flex-wrap items-start gap-4 animate-shuttle-up">
        <div>
          <h1 className="font-display text-4xl">Dashboard</h1>
          <p className="text-secondary mt-2">Welcome back, Admin. Here's what's happening today.</p>
        </div>
        <LastUpdated
          className="ml-auto"
          queryKeys={[
            courtQueryKeys.getCourts(tournamentId, COURTS_QUERY),
            matchQueryKeys.getMatches(tournamentId, ONGOING_MATCHES_QUERY),
            matchQueryKeys.getMatches(tournamentId, RECENT_MATCHES_QUERY),
          ]}
        />
      </div>

      {/* Stats Grid */}
      <DashboardStatsGrid />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <DashboardRecentMatches />

        <div className="space-y-4">
          <DashboardQuickActions />
          <DashboardCourtStatus />
        </div>
      </div>
    </>
  );
}
