import { Table } from "@/components/table/Table";
import { Chip } from "@/components/chip/Chip";
import type { InitRecordType, TableCardLayout, TableColumn } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { dataSourceFormatter } from "@/utils/table";
import { intlFormatDateWithTime } from "@/utils/date";
import { formatPairLabel } from "@/utils/pair";
import type { MatchListItem } from "@/types/matches";
import { MATCH_STATUS_CONFIG } from "./type";
import { MatchActions } from "./MatchActions";
import { useMessages } from "@/i18n/locale";
import { matchActions } from "@/i18n/messages/matchActions";

type MatchTableRow = MatchListItem & InitRecordType;
type MatchTableColumn = TableColumn<MatchTableRow> & { label: string };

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
  onUnseedMatchA?: (id: string) => void;
  onUnseedMatchB?: (id: string) => void;
  onResetMatch?: (id: string) => void;
  onClearScheduleMatch?: (id: string) => void;
  emptyText?: string;
  onEditMatch?: (id: string) => void;
}

/**
 * Paginated match table. Below `lg` rows render as cards (Table `cardLayout`): players, status chip,
 * score/scheduled/court/shuttles facts, and `MatchActions` (labelled primary action + Actions menu).
 * Pass `cardActions` from `useMatchActions` unchanged so handler identities stay stable.
 */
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
    onUnseedMatchA,
    onUnseedMatchB,
    onResetMatch,
    onClearScheduleMatch,
    onEditMatch,
    emptyText = "No matches found.",
  } = props;

  const statusLabels = useMessages(matchActions).status;
  const dataSource = dataSourceFormatter(matches, (item) => item.id);

  const actionsOf = (r: MatchTableRow) => (
    <MatchActions
      match={r}
      onStartMatch={onStartMatch}
      onCompleteMatch={onCompleteMatch}
      onWalkoverMatch={onWalkoverMatch}
      onCorrectScore={onCorrectScore}
      onSeedMatch={onSeedMatch}
      onUnseedMatchA={onUnseedMatchA}
      onUnseedMatchB={onUnseedMatchB}
      onResetMatch={onResetMatch}
      onClearScheduleMatch={onClearScheduleMatch}
      onEditMatch={onEditMatch}
      onViewDetail={onViewDetail}
    />
  );

  const statusColumn: MatchTableColumn = {
    label: "Status",
    fnDataIndex: (r) => r.status,
    render: (r) => {
      const cfg = MATCH_STATUS_CONFIG[r.status];
      if (!cfg) return <span className="text-muted">{r.status}</span>;
      return <Chip color={cfg.color}>{statusLabels[r.status]}</Chip>;
    },
  };

  const playersColumn: MatchTableColumn = {
    label: "Players",
    fnDataIndex: (r) => {
      if (!r.pair_a || !r.pair_b) return "TBD";
      return `${formatPairLabel(r.pair_a)} vs ${formatPairLabel(r.pair_b)}`;
    },
    render: (r) => {
      const pairA = r.pair_a;
      const pairB = r.pair_b;
      if (!pairA || !pairB) {
        return <span className="text-muted text-sm">TBD</span>;
      }
      const pairALabel = formatPairLabel(pairA);
      const pairBLabel = formatPairLabel(pairB);
      const communityA = pairA.player_1?.community?.name ?? "-";
      const communityB = pairB.player_1?.community?.name ?? "-";
      const groupName = pairA.group?.name ?? "-";

      return (
        <div className="text-sm">
          <div className="font-medium">
            {pairALabel}
            <span className="text-muted mx-1">vs</span>
            {pairBLabel}
          </div>
          <div className="text-secondary text-xs">
            {communityA} vs {communityB} · {groupName}
          </div>
        </div>
      );
    },
  };

  const scoreColumn: MatchTableColumn = {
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
  };

  const scheduledColumn: MatchTableColumn = {
    label: "Scheduled",
    fnDataIndex: (r) => r.scheduled_at ?? "Not scheduled",
    render: (r) =>
      r.scheduled_at ? (
        intlFormatDateWithTime(new Date(r.scheduled_at), "en")
      ) : (
        <span className="text-muted">Not scheduled</span>
      ),
  };

  const courtColumn: MatchTableColumn = {
    label: "Court",
    fnDataIndex: (r) => r.court?.name ?? "-",
    render: (r) =>
      r.court ? (
        <span className="text-sm">{r.court.name}</span>
      ) : (
        <span className="text-muted">-</span>
      ),
  };

  const shuttlesColumn: MatchTableColumn = {
    label: "Shuttles",
    fnDataIndex: (r) => r.shuttles_used ?? 0,
    className: "text-center",
    render: (r) => <span className="text-sm">{r.shuttles_used || 0}</span>,
  };

  const actionsColumn: MatchTableColumn = {
    label: "",
    fnDataIndex: (r) => r.id,
    render: actionsOf,
  };

  const columns: MatchTableColumn[] = [
    statusColumn,
    playersColumn,
    scoreColumn,
    scheduledColumn,
    courtColumn,
    shuttlesColumn,
    actionsColumn,
  ];

  // Reuse the named column definitions so reordering table columns cannot mismatch card facts.
  const cardLayout: TableCardLayout<MatchTableRow> = {
    below: "lg",
    title: (r) => <div className="wrap-anywhere">{playersColumn.render?.(r)}</div>,
    status: (r) => statusColumn.render?.(r),
    facts: [
      { label: scoreColumn.label, render: (r) => scoreColumn.render?.(r) },
      { label: scheduledColumn.label, render: (r) => scheduledColumn.render?.(r) },
      { label: courtColumn.label, render: (r) => courtColumn.render?.(r) },
      { label: shuttlesColumn.label, render: (r) => shuttlesColumn.render?.(r) },
    ],
    primaryAction: actionsOf,
  };

  return (
    <Table
      tableId="matches-list"
      cardLayout={cardLayout}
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
