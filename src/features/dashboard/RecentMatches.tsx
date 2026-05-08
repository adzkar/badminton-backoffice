import { Button } from "@/components/button/Button";
import { Chip } from "@/components/chip/Chip";
import { Table } from "@/components/table/Table";
import type { TableColumn } from "@/components/table/type";
import { Icon } from "@iconify/react";

interface MatchRecord {
  key: string;
  playerA: string;
  playerB: string;
  category: string;
  round: string;
  score: string | null;
  status: "live" | "completed" | "scheduled";
  court: string;
}

const matchesData: MatchRecord[] = [
  {
    key: "1",
    playerA: "A. Ginting",
    playerB: "J. Christie",
    category: "Men's Singles",
    round: "Quarter Final",
    score: "21-18, 19-21",
    status: "live",
    court: "Court 3",
  },
  {
    key: "2",
    playerA: "G. Polii",
    playerB: "A. Rahayu",
    category: "Women's Doubles",
    round: "Semi Final",
    score: "21-15, 21-17",
    status: "completed",
    court: "Court 1",
  },
  {
    key: "3",
    playerA: "M. Ahsan",
    playerB: "H. Setiawan",
    category: "Men's Doubles",
    round: "Round of 16",
    score: null,
    status: "scheduled",
    court: "Court 2",
  },
];

const matchColumns: TableColumn<MatchRecord>[] = [
  {
    label: "Match",
    fnDataIndex: (record) => `${record.playerA} vs ${record.playerB}`,
    render: (record) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-stone-200" />
        <div>
          <p className="font-medium">
            {record.playerA} vs {record.playerB}
          </p>
          <p className="text-xs text-stone-500">
            {record.category} - {record.round}
          </p>
        </div>
      </div>
    ),
  },
  {
    label: "Score",
    fnDataIndex: (record) => record.score ?? "-",
    render: (record) => (
      <span
        className={record.score ? "font-mono font-medium" : "font-mono font-medium text-stone-500"}
      >
        {record.score ?? "-"}
      </span>
    ),
  },
  {
    label: "Status",
    fnDataIndex: (record) => record.status,
    render: (record) => {
      const chipProps = {
        live: {
          color: "error" as const,
          className: "animate-live",
          children: "Live",
        },
        completed: { color: "success" as const, children: "Completed" },
        scheduled: { color: "neutral" as const, children: "Scheduled" },
      }[record.status];
      return <Chip {...chipProps} />;
    },
  },
  {
    label: "Court",
    fnDataIndex: (record) => record.court,
  },
];

export const RecentMatches = () => {
  return (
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

      <Table
        tableId="recent-matches"
        columns={matchColumns}
        dataSource={matchesData}
        size="small"
      />
    </div>
  );
};
