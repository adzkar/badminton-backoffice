import { Icon } from "@iconify/react";
import { Button } from "@/components/button/Button";
import { Table } from "@/components/table/Table";
import { Chip } from "@/components/chip/Chip";
import type { TableColumn } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { dataSourceFormatter } from "@/utils/table";
import { intlFormatDateWithTime } from "@/utils/date";
import type { MatchListItem } from "@/types/matches";
import { MATCH_STATUS_CONFIG } from "./type";

interface MatchesListProps {
  matches: MatchListItem[];
  isLoading: boolean;
  total: number;
  page: number;
  pageSize: PageSizeType;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: PageSizeType) => void;
  onViewDetail: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onStartMatch?: (id: string) => void;
  onCompleteMatch?: (id: string) => void;
  emptyText?: string;
}

export const MatchesList = (props: MatchesListProps) => {
  const {
    matches,
    isLoading,
    total,
    page,
    pageSize,
    onPageChange,
    onPageSizeChange,
    onViewDetail,
    onEdit,
    onDelete,
    onStartMatch,
    onCompleteMatch,
    emptyText = "No matches found.",
  } = props;

  const dataSource = dataSourceFormatter(matches, (item) => item.id);

  const columns: TableColumn<(typeof dataSource)[number]>[] = [
    {
      label: "Status",
      fnDataIndex: (r) => r.status,
      render: (r) => {
        const cfg = MATCH_STATUS_CONFIG[r.status];
        if (!cfg) return <span className="text-muted">{r.status}</span>;
        return <Chip color={cfg.color}>{cfg.label}</Chip>;
      },
    },
    {
      label: "Players",
      fnDataIndex: (r) =>
        `${r.pair_a.player_1.name}/${r.pair_a.player_2.name} vs ${r.pair_b.player_1.name}/${r.pair_b.player_2.name}`,
      render: (r) => (
        <div className="text-sm">
          <div className="font-medium">
            {r.pair_a.player_1.name} / {r.pair_a.player_2.name}
            <span className="text-muted mx-1">vs</span>
            {r.pair_b.player_1.name} / {r.pair_b.player_2.name}
          </div>
          <div className="text-secondary text-xs">
            {r.pair_a.player_1.community.name} vs {r.pair_b.player_1.community.name} ·{" "}
            {r.pair_a.group.name}
          </div>
        </div>
      ),
    },
    {
      label: "Score",
      fnDataIndex: (r) => `${r.winner_score ?? "-"} - ${r.loser_score ?? "-"}`,
      render: (r) => {
        if (r.winner_score === null || r.loser_score === null) {
          return <span className="text-muted">-</span>;
        }
        return (
          <span className="font-mono">
            {r.winner_score} - {r.loser_score}
          </span>
        );
      },
    },
    {
      label: "Scheduled",
      fnDataIndex: (r) => r.scheduled_at ?? "Not scheduled",
      render: (r) =>
        r.scheduled_at ? (
          intlFormatDateWithTime(new Date(r.scheduled_at), "en")
        ) : (
          <span className="text-muted">Not scheduled</span>
        ),
    },
    {
      label: "Court",
      fnDataIndex: (r) => r.court?.name ?? "-",
      render: (r) =>
        r.court ? (
          <span className="text-sm">{r.court.name}</span>
        ) : (
          <span className="text-muted">-</span>
        ),
    },
    {
      label: "Shuttles",
      fnDataIndex: (r) => r.shuttles_used ?? 0,
      render: (r) => <span className="text-sm">{r.shuttles_used || 0}</span>,
    },
    {
      label: "",
      fnDataIndex: (r) => r.id,
      render: (r) => (
        <div className="flex items-center justify-end gap-1">
          {r.status === "scheduled" && onStartMatch && (
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:play" className="w-4 h-4" />}
              aria-label="Start match"
              onClick={() => onStartMatch(r.id)}
            />
          )}
          {r.status === "in_progress" && onCompleteMatch && (
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:check-circle" className="w-4 h-4" />}
              aria-label="Complete match"
              onClick={() => onCompleteMatch(r.id)}
            />
          )}
          <Button
            variant="text"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:info" className="w-4 h-4" />}
            aria-label="View detail"
            onClick={() => onViewDetail(r.id)}
          />
          <Button
            variant="text"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
            aria-label="Edit match"
            onClick={() => onEdit(r.id)}
          />
          <Button
            variant="text"
            color="danger"
            size="small"
            icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
            aria-label="Delete match"
            onClick={() => onDelete(r.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <Table
      tableId="matches-list"
      columns={columns}
      dataSource={dataSource}
      isLoading={isLoading}
      emptyText={emptyText}
      pagination={{
        total,
        currentPage: page,
        onChangeCurrentPage: onPageChange,
        pageSize,
        onChangePageSize: (size) => {
          onPageSizeChange(size as PageSizeType);
          onPageChange(1);
        },
        hideOnOnePage: true,
      }}
    />
  );
};
