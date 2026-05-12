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
import { Tooltip } from "@/components/tooltip/Tooltip";

interface MatchesListProps {
  matches: MatchListItem[];
  isLoading: boolean;
  total: number;
  page: number;
  pageSize: PageSizeType;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: PageSizeType) => void;
  onViewDetail: (id: string) => void;
  onStartMatch?: (id: string) => void;
  onCompleteMatch?: (id: string) => void;
  onWalkoverMatch?: (id: string) => void;
  onCorrectScore?: (id: string) => void;
  onSeedMatch?: (id: string) => void;
  emptyText?: string;
  onEditMatch?: (id: string) => void;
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
    onStartMatch,
    onCompleteMatch,
    onWalkoverMatch,
    onCorrectScore,
    onSeedMatch,
    onEditMatch,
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
      fnDataIndex: (r) => {
        const pairA = r.pair_a;
        const pairB = r.pair_b;
        if (!pairA || !pairB) return "TBD";
        const p1 = pairA.player_1?.name ?? "TBD";
        const p2 = pairA.player_2?.name ?? "TBD";
        const p3 = pairB.player_1?.name ?? "TBD";
        const p4 = pairB.player_2?.name ?? "TBD";
        return `${p1}/${p2} vs ${p3}/${p4}`;
      },
      render: (r) => {
        const pairA = r.pair_a;
        const pairB = r.pair_b;
        if (!pairA || !pairB) {
          return <span className="text-muted text-sm">TBD</span>;
        }
        const p1Name = pairA.player_1?.name ?? "TBD";
        const p2Name = pairA.player_2?.name ?? "TBD";
        const p3Name = pairB.player_1?.name ?? "TBD";
        const p4Name = pairB.player_2?.name ?? "TBD";
        const communityA = pairA.player_1?.community?.name ?? "-";
        const communityB = pairB.player_1?.community?.name ?? "-";
        const groupName = pairA.group?.name ?? "-";

        return (
          <div className="text-sm">
            <div className="font-medium">
              {p1Name} / {p2Name}
              <span className="text-muted mx-1">vs</span>
              {p3Name} / {p4Name}
            </div>
            <div className="text-secondary text-xs">
              {communityA} vs {communityB} · {groupName}
            </div>
          </div>
        );
      },
    },
    {
      label: "Score",
      fnDataIndex: (r) => {
        if (r.winner_score === null || r.loser_score === null) {
          return "-";
        }
        const isPairAWinner = r.winner_id === r.pair_a?.id;
        const leftScore = isPairAWinner ? r.winner_score : r.loser_score;
        const rightScore = isPairAWinner ? r.loser_score : r.winner_score;
        return `${leftScore} - ${rightScore}`;
      },
      render: (r) => {
        if (r.winner_score === null || r.loser_score === null) {
          return <span className="text-muted">-</span>;
        }
        const isPairAWinner = r.winner_id === r.pair_a?.id;
        const leftScore = isPairAWinner ? r.winner_score : r.loser_score;
        const rightScore = isPairAWinner ? r.loser_score : r.winner_score;
        return (
          <span className="font-mono">
            {leftScore} - {rightScore}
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
      className: "text-center",
      render: (r) => <span className="text-sm">{r.shuttles_used || 0}</span>,
    },
    {
      label: "",
      fnDataIndex: (r) => r.id,
      render: (r) => (
        <div className="flex items-center justify-end gap-1">
          {r.status === "pending" && onStartMatch && (
            <Tooltip id={`start-match-${r.id}`} content="Start match">
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:play" className="w-4 h-4" />}
                aria-label="Start match"
                onClick={() => onStartMatch(r.id)}
              />
            </Tooltip>
          )}
          {r.status === "ongoing" && onCompleteMatch && (
            <Tooltip id={`complete-match-${r.id}`} content="Complete match">
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:check-circle" className="w-4 h-4" />}
                aria-label="Complete match"
                onClick={() => onCompleteMatch(r.id)}
              />
            </Tooltip>
          )}
          {(r.status === "pending" || r.status === "ongoing") && onWalkoverMatch && (
            <Tooltip id={`walkover-match-${r.id}`} content="Walkover match">
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:flag" className="w-4 h-4" />}
                aria-label="Walkover match"
                onClick={() => onWalkoverMatch(r.id)}
              />
            </Tooltip>
          )}
          {r.status === "completed" && onCorrectScore && (
            <Tooltip id={`correct-score-${r.id}`} content="Correct score">
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:edit-3" className="w-4 h-4" />}
                aria-label="Correct score"
                onClick={() => onCorrectScore(r.id)}
              />
            </Tooltip>
          )}
          {(!r.pair_a || !r.pair_b) && onSeedMatch && (
            <Tooltip id={`seed-match-${r.id}`} content="Seed match">
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:git-branch" className="w-4 h-4" />}
                aria-label="Seed match"
                onClick={() => onSeedMatch(r.id)}
              />
            </Tooltip>
          )}
          {onEditMatch && r.status === "pending" && (
            <Tooltip id={`edit-match-${r.id}`} content="Edit match">
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:edit" className="w-4 h-4" />}
                aria-label="Edit match"
                onClick={() => onEditMatch(r.id)}
              />
            </Tooltip>
          )}
          <Tooltip id={`view-detail-${r.id}`} content="View detail">
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:info" className="w-4 h-4" />}
              aria-label="View detail"
              onClick={() => onViewDetail(r.id)}
            />
          </Tooltip>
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
