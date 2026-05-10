import { useState } from "react";
import { Icon } from "@iconify/react";
import { useGetMatches } from "@/services/matches";
import { useGetAllGroupStandings } from "@/services/group-standings";
import { Table } from "@/components/table/Table";
import type { TableColumn } from "@/components/table/type";
import { dataSourceFormatter } from "@/utils/table";
import { MatchesList } from "./MatchesList";
import type { PhaseViewProps } from "./type";
import type { PageSizeType } from "@/components/pagination/type";

interface GroupStandingDataSource {
  key: string | number;
  id: string;
  group_id: string;
  group_name: string;
  pair_id: string;
  matches_played: number;
  wins: number;
  losses: number;
  pf: number;
  pa: number;
  pd: number;
  position: number;
}

export const GroupPhaseView = (props: PhaseViewProps) => {
  const { phaseId, tournamentId, onMatchClick } = props;

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);

  const { data: matchesData, isLoading: matchesLoading } = useGetMatches(tournamentId, {
    phase_id: phaseId,
    page,
    page_size: pageSize,
  });

  const { data: standingsData, isLoading: standingsLoading } =
    useGetAllGroupStandings(tournamentId);

  // Flatten all group standings into a single array with group name
  const allStandings: GroupStandingDataSource[] = dataSourceFormatter(
    (standingsData?.data ?? []).flatMap((g) =>
      g.standings.map((s) => ({ ...s, group_name: g.group_name })),
    ),
    (item) => item.id,
  );

  const standingsColumns: TableColumn<GroupStandingDataSource>[] = [
    {
      label: "#",
      fnDataIndex: (r) => r.position,
      render: (r) => <span className="font-bold">{r.position}</span>,
    },
    {
      label: "Group",
      fnDataIndex: (r) => r.group_name,
      render: (r) => <span className="text-xs text-secondary">{r.group_name}</span>,
    },
    {
      label: "Pair",
      fnDataIndex: (r) => r.pair_id,
      render: (r) => <span className="text-xs">{r.pair_id.slice(0, 8)}</span>,
    },
    {
      label: "P",
      fnDataIndex: (r) => r.matches_played,
    },
    {
      label: "W",
      fnDataIndex: (r) => r.wins,
    },
    {
      label: "L",
      fnDataIndex: (r) => r.losses,
    },
    {
      label: "PF",
      fnDataIndex: (r) => r.pf,
    },
    {
      label: "PA",
      fnDataIndex: (r) => r.pa,
    },
    {
      label: "PD",
      fnDataIndex: (r) => r.pd,
      render: (r) => (
        <span className={r.pd > 0 ? "text-success" : r.pd < 0 ? "text-error" : ""}>{r.pd}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Standings Section */}
      <div className="bg-secondary rounded-lg border border-default p-4">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Icon icon="lucide:trophy" className="w-5 h-5" />
          Group Standings
        </h3>
        <Table
          tableId="group-standings"
          columns={standingsColumns}
          dataSource={allStandings}
          isLoading={standingsLoading}
          emptyText="No standings available."
          pagination={{
            hideOnOnePage: true,
            total: allStandings.length,
            currentPage: 1,
            onChangeCurrentPage: () => {},
            pageSize: 100,
            onChangePageSize: () => {},
          }}
        />
      </div>

      {/* Matches Section */}
      <div className="bg-secondary rounded-lg border border-default p-4">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Icon icon="lucide:swords" className="w-5 h-5" />
          Matches
        </h3>
        <MatchesList
          matches={matchesData?.data.items ?? []}
          isLoading={matchesLoading}
          total={matchesData?.data.total ?? 0}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          onViewDetail={(id) => onMatchClick?.(id)}
          // TODO: Implement edit functionality when needed
          onEdit={() => {}}
          // TODO: Implement delete functionality when needed
          onDelete={() => {}}
        />
      </div>
    </div>
  );
};
