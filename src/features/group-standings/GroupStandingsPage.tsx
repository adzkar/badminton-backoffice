import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMemo } from "react";
import { Icon } from "@iconify/react";
import { useGetAllGroupStandings } from "@/services/group-standings";
import { useGetGroups } from "@/services/groups";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { Chip } from "@/components/chip/Chip";
import type { AllGroupStandings, GroupStanding } from "@/types/group-standings";
import type { Group } from "@/types/groups";

interface MergedGroupStandings {
  group_id: string;
  group_name: string;
  standings: GroupStanding[];
  members: Group["members"];
  hasStandings: boolean;
}

const STAT_COLUMNS = [
  {
    key: "mp",
    label: "MP",
    render: (standing: GroupStanding) => <StatCell value={standing.matches_played} />,
  },
  {
    key: "w",
    label: "W",
    render: (standing: GroupStanding) => <StatCell value={standing.wins} highlight="success" />,
  },
  {
    key: "l",
    label: "L",
    render: (standing: GroupStanding) => <StatCell value={standing.losses} highlight="error" />,
  },
  {
    key: "pf",
    label: "PF",
    render: (standing: GroupStanding) => <StatCell value={standing.pf} />,
  },
  {
    key: "pa",
    label: "PA",
    render: (standing: GroupStanding) => <StatCell value={standing.pa} />,
  },
  {
    key: "pd",
    label: "PD",
    render: (standing: GroupStanding) => <PDCell value={standing.pd} />,
  },
] as const;

function StandingRow({
  rank,
  playerNames,
  community,
  standing,
  isLast,
}: {
  rank: number | null;
  playerNames: string;
  community?: string;
  standing: GroupStanding | null;
  isLast: boolean;
}) {
  const rankColors: Record<number, string> = {
    1: "text-amber-500",
    2: "text-stone-400",
    3: "text-amber-700",
  };
  const rankColor =
    (rank === null ? undefined : rankColors[rank]) ?? "text-[var(--color-text-tertiary)]";

  return (
    <div
      className={`py-2.5 px-4 md:grid md:grid-cols-[2rem_1fr_repeat(6,2.5rem)] md:items-center md:gap-x-3 ${
        !isLast ? "border-b border-[var(--color-border-subtle)]" : ""
      } hover:bg-[var(--color-bg-tertiary)] transition-colors duration-[var(--duration-instant)]`}
    >
      <div className="grid grid-cols-[1.5rem_1fr] gap-x-3 gap-y-2 md:contents">
        <span className={`text-sm font-bold tabular-nums ${rankColor}`}>{rank ?? "-"}</span>

        <div className="flex flex-col min-w-0">
          <span className="text-sm font-medium break-words capitalize md:truncate">
            {playerNames}
          </span>
          {community && (
            <span className="text-xs text-[var(--color-text-tertiary)] break-words md:truncate">
              {community}
            </span>
          )}
        </div>

        <div className="col-start-2 grid grid-cols-6 gap-x-1 md:contents">
          {STAT_COLUMNS.map((column) => (
            <div key={column.key} className="flex flex-col items-center md:contents">
              <span className="text-xs uppercase tracking-wider text-[var(--color-text-tertiary)] md:hidden">
                {column.label}
              </span>
              {standing ? (
                column.render(standing)
              ) : (
                <span className="text-center text-xs text-[var(--color-text-tertiary)]">—</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCell({ value, highlight }: { value: number; highlight?: "success" | "error" }) {
  const colorMap = {
    success: "text-[var(--color-success)]",
    error: "text-[var(--color-error)]",
  };
  return (
    <span
      className={`text-center text-sm tabular-nums font-medium ${
        highlight ? colorMap[highlight] : "text-[var(--color-text-secondary)]"
      }`}
    >
      {value}
    </span>
  );
}

function PDCell({ value }: { value: number }) {
  const color =
    value > 0
      ? "text-[var(--color-success)]"
      : value < 0
        ? "text-[var(--color-error)]"
        : "text-[var(--color-text-tertiary)]";
  return (
    <span className={`text-center text-sm tabular-nums font-medium ${color}`}>
      {value > 0 ? `+${value}` : value}
    </span>
  );
}

/** Column header from `md` up; below `md` each stat carries its own label. */
function TableHeader() {
  return (
    <div className="hidden md:grid grid-cols-[2rem_1fr_repeat(6,2.5rem)] items-center gap-x-3 py-2 px-4 bg-[var(--color-bg-tertiary)] border-b border-[var(--color-border)]">
      <span />
      <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
        Pair
      </span>
      {STAT_COLUMNS.map((column) => (
        <span
          key={column.key}
          className="text-center text-xs font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]"
        >
          {column.label}
        </span>
      ))}
    </div>
  );
}

type Member = Group["members"][number];

interface StandingRowData {
  key: string;
  rank: number | null;
  playerNames: string;
  community?: string;
  standing: GroupStanding | null;
}

function memberLabels(member: Member) {
  const { player1, player2 } = member;
  return {
    playerNames: `${player1.name} / ${player2.name}`,
    community:
      player1.community === player2.community
        ? player1.community
        : `${player1.community} · ${player2.community}`,
  };
}

/** Ranked pairs by `position`, then members that have no standings row yet. */
function buildRows(group: MergedGroupStandings): StandingRowData[] {
  const ranked = group.standings
    .slice()
    .sort((a, b) => (a.position ?? Infinity) - (b.position ?? Infinity))
    .map((s): StandingRowData => {
      const member = group.members.find((m) => m.pair_id === s.pair_id);
      return {
        key: s.id,
        rank: s.position,
        standing: s,
        ...(member ? memberLabels(member) : { playerNames: s.pair_id }),
      };
    });
  const rankedPairIds = new Set(group.standings.map((s) => s.pair_id));
  const unranked = group.members
    .filter((m) => !rankedPairIds.has(m.pair_id))
    .map((m): StandingRowData => ({ key: m.id, rank: null, standing: null, ...memberLabels(m) }));
  return [...ranked, ...unranked];
}

function GroupCard({ group }: { group: MergedGroupStandings }) {
  const rows = useMemo(() => buildRows(group), [group]);
  return (
    <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-[var(--radius-lg)] overflow-hidden shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-shadow duration-[var(--duration-normal)]">
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--color-border)] bg-gradient-to-r from-[rgba(37,99,235,0.04)] to-transparent">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <div className="w-8 h-8 rounded-[var(--radius-md)] bg-[var(--color-accent)]/10 flex items-center justify-center flex-shrink-0">
            <Icon icon="lucide:layout-grid" className="w-4 h-4 text-[var(--color-accent)]" />
          </div>
          <span className="min-w-0 font-semibold text-base wrap-anywhere">{group.group_name}</span>
          <Chip color="neutral" size="sm">
            {group.members.length} pairs
          </Chip>
        </div>

        {group.hasStandings ? (
          <Chip color="success" size="sm">
            <span className="flex items-center gap-1">
              <Icon icon="lucide:check-circle" className="w-3 h-3" />
              Live
            </span>
          </Chip>
        ) : (
          <Chip color="warning" size="sm">
            <span className="flex items-center gap-1">
              <Icon icon="lucide:clock" className="w-3 h-3" />
              Pending
            </span>
          </Chip>
        )}
      </div>

      <TableHeader />

      {rows.map((row, idx) => (
        <StandingRow
          key={row.key}
          rank={row.rank}
          playerNames={row.playerNames}
          community={row.community}
          standing={row.standing}
          isLast={idx === rows.length - 1}
        />
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-[var(--color-bg-tertiary)] flex items-center justify-center mb-4">
        <Icon icon="lucide:trophy" className="w-8 h-8 text-[var(--color-text-tertiary)]" />
      </div>
      <p className="text-[var(--color-text-secondary)] font-medium">No groups found</p>
      <p className="text-sm text-[var(--color-text-tertiary)] mt-1">
        Create groups first to see standings here.
      </p>
    </div>
  );
}

/**
 * Read-only standings per group.
 *
 * Route: `/group-standings` (see `docs/map/routes.md`).
 * Services: `group-standings`, `groups`.
 */
export function GroupStandingsPage() {
  const tournamentId = useActiveTournament();

  const { data: standingsData, isLoading: isLoadingStandings } =
    useGetAllGroupStandings(tournamentId);

  const { data: groupsData, isLoading: isLoadingGroups } = useGetGroups(tournamentId, {
    all: true,
  });

  const isLoading = isLoadingStandings || isLoadingGroups;

  const mergedGroups: MergedGroupStandings[] = useMemo(() => {
    const groups: Group[] = groupsData?.data.items ?? [];
    const standings: AllGroupStandings[] = standingsData?.data ?? [];

    return groups.map((group) => {
      const found = standings.find((s) => s.group_id === group.id);
      return {
        group_id: group.id,
        group_name: group.name,
        standings: found?.standings ?? [],
        members: group.members,
        hasStandings: !!(found && found.standings.length > 0),
      };
    });
  }, [groupsData, standingsData]);

  const liveCount = mergedGroups.filter((g) => g.hasStandings).length;
  const pendingCount = mergedGroups.length - liveCount;

  return (
    <>
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Group Standings</h1>
            <p className="text-secondary mt-2">
              Live rankings for all groups in the active tournament.
            </p>
          </div>

          {!isLoading && mergedGroups.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-md)] bg-[var(--color-bg-secondary)] border border-[var(--color-border)]">
                <span className="w-2 h-2 rounded-full bg-[var(--color-success)]" />
                <span className="text-xs text-[var(--color-text-secondary)]">{liveCount} live</span>
              </div>
              {pendingCount > 0 && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-md)] bg-[var(--color-bg-secondary)] border border-[var(--color-border)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-warning)]" />
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    {pendingCount} pending
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <LoadingAnimation className="w-8 h-8" />
        </div>
      ) : mergedGroups.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {mergedGroups.map((group) => (
            <GroupCard key={group.group_id} group={group} />
          ))}
        </div>
      )}
    </>
  );
}
