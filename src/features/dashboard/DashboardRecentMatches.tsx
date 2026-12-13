import { useEffect, useMemo } from "react";
import { Icon } from "@iconify/react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/button/Button";
import { Chip } from "@/components/chip/Chip";
import { Table } from "@/components/table/Table";
import type { InitRecordType, TableCardLayout, TableColumn } from "@/components/table/type";
import type { MatchStatus } from "@/types/matches";
import { useGetMatches } from "@/services/matches";
import { formatPairLabel } from "@/utils/pair";
import { dataSourceFormatter } from "@/utils/table";
import { useNavigate } from "@tanstack/react-router";
import { useActiveTournament } from "@/hooks/useActiveTournament";

interface MatchRow extends InitRecordType {
  id: string;
  pairA: string;
  pairB: string;
  round: string;
  score: string | null;
  status: MatchStatus;
  court: string;
}

const STATUS_CHIP_MAP = {
  created: { color: "neutral" as const, children: "Created" },
  ongoing: {
    color: "error" as const,
    className: "animate-live",
    children: "Live",
  },
  completed: { color: "success" as const, children: "Completed" },
  pending: { color: "neutral" as const, children: "Scheduled" },
  walkover: { color: "warning" as const, children: "Walkover" },
} as const;

/** Shared with `DashboardPage` so its "Last updated" label reads the same cache entry. */
export const RECENT_MATCHES_QUERY = { page: 1, page_size: 5 } as const;

const matchCardLayout: TableCardLayout<MatchRow> = {
  title: (record) => `${record.pairA} vs ${record.pairB}`,
  status: (record) => <Chip {...STATUS_CHIP_MAP[record.status]} />,
  facts: [
    { label: "Round", render: (record) => record.round },
    {
      label: "Score",
      render: (record) => <span className="font-mono">{record.score ?? "—"}</span>,
    },
    { label: "Court", render: (record) => record.court },
  ],
};

function formatScore(winnerScore: number | null, loserScore: number | null): string | null {
  if (winnerScore === null || loserScore === null) return null;
  return `${winnerScore} - ${loserScore}`;
}

const matchColumns: TableColumn<MatchRow>[] = [
  {
    label: "Match",
    fnDataIndex: (record) => `${record.pairA} vs ${record.pairB}`,
    render: (record) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-[var(--color-bg-tertiary)] flex items-center justify-center">
          <Icon icon="lucide:swords" className="w-4 h-4 text-tertiary" />
        </div>
        <div>
          <p className="font-medium">
            {record.pairA} vs {record.pairB}
          </p>
          <p className="text-xs text-tertiary">{record.round}</p>
        </div>
      </div>
    ),
  },
  {
    label: "Score",
    fnDataIndex: (record) => record.score ?? "—",
    render: (record) => (
      <span
        className={record.score ? "font-mono font-medium" : "font-mono font-medium text-tertiary"}
      >
        {record.score ?? "—"}
      </span>
    ),
  },
  {
    label: "Status",
    fnDataIndex: (record) => record.status,
    render: (record) => {
      const chipProps = STATUS_CHIP_MAP[record.status];
      return <Chip {...chipProps} />;
    },
  },
  {
    label: "Court",
    fnDataIndex: (record) => record.court,
  },
];

export function DashboardRecentMatches() {
  const queryClient = useQueryClient();
  const tournamentId = useActiveTournament();
  const navigate = useNavigate();

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["tournaments"] });
  }, [tournamentId, queryClient]);

  const { data, isLoading } = useGetMatches(tournamentId, RECENT_MATCHES_QUERY, { live: true });

  const matches: MatchRow[] = useMemo(() => {
    const items = data?.data.items ?? [];
    const formatted = items.map((match) => ({
      id: match.id,
      pairA: formatPairLabel(match.pair_a),
      pairB: formatPairLabel(match.pair_b),
      round: match.round_id?.name ?? "—",
      score: formatScore(match.winner_score, match.loser_score),
      status: match.status,
      court: match.court?.name ?? "—",
    }));
    return dataSourceFormatter(formatted, (item) => item.id);
  }, [data]);

  return (
    <div className="lg:col-span-2 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Recent Matches</h2>
        <Button
          variant="text"
          color="primary"
          size="small"
          icon={<Icon icon="lucide:arrow-right" className="w-4 h-4" />}
          iconPosition="right"
          className="shrink-0"
          onClick={() => {
            navigate({
              to: "/matches",
              search: {
                phase: undefined,
              },
            });
          }}
        >
          View All
        </Button>
      </div>

      <Table
        tableId="recent-matches"
        columns={matchColumns}
        dataSource={matches}
        isLoading={isLoading}
        emptyText="No matches yet"
        size="small"
        cardLayout={matchCardLayout}
      />
    </div>
  );
}
