import { createFileRoute } from "@tanstack/react-router";
import { Icon } from "@iconify/react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/button/Button";
import { Chip } from "@/components/chip/Chip";

export const Route = createFileRoute("/_authenticated/")({
  component: DashboardPage,
});

export function DashboardPage() {
  return (
    <DashboardLayout>
      {/* Welcome Section */}
      <div className="mb-8 animate-shuttle-up">
        <h1 className="font-display text-4xl">Dashboard</h1>
        <p className="text-secondary mt-2">Welcome back, Admin. Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
        <StatCard icon="lucide:trophy" label="Active Tournaments" value="3" trend="+1 this week" />
        <StatCard
          icon="lucide:users"
          label="Registered Players"
          value="256"
          trend="+24 this month"
        />
        <StatCard icon="lucide:swords" label="Matches Today" value="48" trend="12 completed" />
        <StatCard icon="lucide:crown" label="Champions" value="12" trend="4 tournaments" />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Matches */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Matches</h2>
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:arrow-right" className="w-4 h-4" />}
              iconPosition="right"
            >
              View All
            </Button>
          </div>

          <div className="card">
            <div className="table-container -mx-6 -my-6">
              <table className="table">
                <thead>
                  <tr>
                    <th>Match</th>
                    <th>Score</th>
                    <th>Status</th>
                    <th>Court</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[var(--color-bg-tertiary)]" />
                        <div>
                          <p className="font-medium">A. Ginting vs J. Christie</p>
                          <p className="text-xs text-tertiary">Men's Singles - Quarter Final</p>
                        </div>
                      </div>
                    </td>
                    <td className="font-mono font-medium">21-18, 19-21</td>
                    <td>
                      <Chip color="error" className="animate-live">
                        Live
                      </Chip>
                    </td>
                    <td>Court 3</td>
                  </tr>
                  <tr>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[var(--color-bg-tertiary)]" />
                        <div>
                          <p className="font-medium">G. Polii / A. Rahayu</p>
                          <p className="text-xs text-tertiary">Women's Doubles - Semi Final</p>
                        </div>
                      </div>
                    </td>
                    <td className="font-mono font-medium">21-15, 21-17</td>
                    <td>
                      <Chip color="success">Completed</Chip>
                    </td>
                    <td>Court 1</td>
                  </tr>
                  <tr>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[var(--color-bg-tertiary)]" />
                        <div>
                          <p className="font-medium">M. Ahsan / H. Setiawan</p>
                          <p className="text-xs text-tertiary">Men's Doubles - Round of 16</p>
                        </div>
                      </div>
                    </td>
                    <td className="font-mono font-medium text-tertiary">-</td>
                    <td>
                      <Chip color="neutral">Scheduled</Chip>
                    </td>
                    <td>Court 2</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar Content */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Quick Actions</h2>

          <div className="card card-featured space-y-3">
            <Button
              variant="filled"
              color="primary"
              size="medium"
              className="w-full justify-start"
              icon={<Icon icon="lucide:plus-circle" className="w-5 h-5" />}
            >
              New Tournament
            </Button>
            <Button
              variant="filled"
              color="primary"
              size="medium"
              className="w-full justify-start"
              icon={<Icon icon="lucide:user-plus" className="w-5 h-5" />}
            >
              Add Player
            </Button>
            <Button
              variant="filled"
              color="primary"
              size="medium"
              className="w-full justify-start"
              icon={<Icon icon="lucide:calendar-plus" className="w-5 h-5" />}
            >
              Schedule Match
            </Button>
          </div>

          <h2 className="text-xl font-semibold pt-4">Court Status</h2>
          <div className="card space-y-3">
            <CourtStatus court="Court 1" status="occupied" match="G. Polii / A. Rahayu" />
            <div className="divider" />
            <CourtStatus court="Court 2" status="available" />
            <div className="divider" />
            <CourtStatus court="Court 3" status="live" match="A. Ginting vs J. Christie" />
            <div className="divider" />
            <CourtStatus court="Court 4" status="maintenance" />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

// Sub-components for the dashboard

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  trend: string;
}

function StatCard({ icon, label, value, trend }: StatCardProps) {
  return (
    <div className="card card-interactive hover-lift">
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-[var(--color-accent)]/10 flex items-center justify-center">
          <Icon icon={icon} className="w-5 h-5 text-[var(--color-accent)]" />
        </div>
        <span className="text-xs text-tertiary bg-[var(--color-bg-tertiary)] px-2 py-1 rounded">
          {trend}
        </span>
      </div>
      <div className="mt-4">
        <p className="font-display text-3xl">{value}</p>
        <p className="text-sm text-secondary mt-1">{label}</p>
      </div>
    </div>
  );
}

interface CourtStatusProps {
  court: string;
  status: "available" | "occupied" | "live" | "maintenance";
  match?: string;
}

function CourtStatus({ court, status, match }: CourtStatusProps) {
  const statusConfig = {
    available: {
      label: "Available",
      color: "success" as const,
      dot: "bg-[var(--color-success)]",
    },
    occupied: {
      label: "Occupied",
      color: "neutral" as const,
      dot: "bg-[var(--color-text-muted)]",
    },
    live: {
      label: "Live Match",
      color: "accent" as const,
      dot: "bg-[var(--color-accent)] animate-live",
    },
    maintenance: {
      label: "Maintenance",
      color: "warning" as const,
      dot: "bg-[var(--color-warning)]",
    },
  };

  const config = statusConfig[status];

  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="font-medium">{court}</p>
        {match && <p className="text-xs text-tertiary truncate max-w-[180px]">{match}</p>}
      </div>
      <div className="flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${config.dot}`} />
        <Chip color={config.color}>{config.label}</Chip>
      </div>
    </div>
  );
}
