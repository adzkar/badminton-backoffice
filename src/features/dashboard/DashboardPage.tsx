import { createFileRoute } from "@tanstack/react-router";
import { DashboardStatsGrid } from "./DashboardStatsGrid";
import { DashboardRecentMatches } from "./DashboardRecentMatches";
import { DashboardQuickActions } from "./DashboardQuickActions";
import { DashboardCourtStatus } from "./DashboardCourtStatus";

export const Route = createFileRoute("/_authenticated/")({
  component: DashboardPage,
});

/**
 * Landing page for the active tournament: stats grid, live court status, recent matches and quick actions.
 *
 * Route: `/` (see `docs/map/routes.md`).
 * Services: `tournaments`, `matches`, `player-registration`, `courts`.
 */
export function DashboardPage() {
  return (
    <>
      {/* Welcome Section */}
      <div className="mb-8 animate-shuttle-up">
        <h1 className="font-display text-4xl">Dashboard</h1>
        <p className="text-secondary mt-2">Welcome back, Admin. Here's what's happening today.</p>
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
