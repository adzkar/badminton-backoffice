import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { getRouteApi } from "@tanstack/react-router";
import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useGetPrizeRanks } from "@/services/prize";
import { Button } from "@/components/button/Button";
import { Chip } from "@/components/chip/Chip";
import { Table } from "@/components/table/Table";
import { ShowDeletedToggle } from "@/components/showDeletedToggle/ShowDeletedToggle";
import { DeletedChip } from "@/components/showDeletedToggle/DeletedChip";
import type { TableColumn } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { dataSourceFormatter } from "@/utils/table";
import { formatCurrency } from "@/utils/string";
import { formatPairLabel } from "@/utils/pair";
import { intlFormatDateWithTime } from "@/utils/date";
import type { PrizeRank } from "@/types/prize";
import type { PrizeRankDataSource } from "./type";
import { RestorePrizeRank } from "./RestorePrizeRank";
import { CreatePrizeRank } from "./CreatePrizeRank";
import { UpdatePrizeRank } from "./UpdatePrizeRank";
import { DeletePrizeRank } from "./DeletePrizeRank";
import { MarkPrizeRankPaid } from "./MarkPrizeRankPaid";
import { VoidPrizeRankPayout } from "./VoidPrizeRankPayout";
import { PrizeRankDetail } from "./PrizeRankDetail";

const route = getRouteApi("/_authenticated/_prize/prize-ranks");

const formatDateTime = (value: string) => intlFormatDateWithTime(new Date(value), "en");

/**
 * Prize placements of the active tournament with their money breakdown (gross, shuttle deduction,
 * net) and payout state.
 *
 * Amounts come from the API. An unpaid row is "Live": the API recalculates it on every read from
 * the rank's prize config and the pair's unsettled shuttle usage (it falls back to the last stored
 * snapshot when the rank has no live config). A paid row (`paid_at`) is "Frozen" at the payout
 * values and locked. `voided_at` is the last void time; the API clears it when the row is paid again.
 *
 * Placement (create/edit) sends rank and pair only. Live unpaid rows offer Mark as Paid, Edit and
 * Delete; live paid rows offer only Void Payout, with a note that the row is locked until voided
 * (the API rejects edit/delete/restore of a paid row with `409`).
 *
 * "Show deleted" is off by default (`include_deleted`, part of the query key). Restore is offered
 * only on deleted unpaid rows; the API rejects restoring a paid row with `409`.
 *
 * `?rank=<id>` (linked from payout transactions) opens `PrizeRankDetail`; closing it drops the
 * param.
 *
 * Route: `/prize-ranks` (admin/superadmin, guarded by `requireRoles`; see `docs/map/routes.md`).
 * Services: `prize`.
 */
export function PrizeRanksPage() {
  const tournamentId = useActiveTournament();
  const { rank: linkedRankId } = route.useSearch();
  const navigate = route.useNavigate();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [restoreId, setRestoreId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updateRank, setUpdateRank] = useState<PrizeRank | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [markPaidId, setMarkPaidId] = useState<string | null>(null);
  const [voidId, setVoidId] = useState<string | null>(null);

  const { data, isLoading } = useGetPrizeRanks(tournamentId, {
    page,
    page_size: pageSize,
    include_deleted: includeDeleted || undefined,
  });

  const ranks: PrizeRankDataSource[] = useMemo(
    () => dataSourceFormatter(data?.data.items ?? [], (item) => item.id),
    [data],
  );

  const columns: TableColumn<PrizeRankDataSource>[] = [
    {
      label: "Rank",
      fnDataIndex: (r) => r.rank,
      render: (r) => (
        <div className="flex items-center gap-2">
          <span>{r.rank}</span>
          <DeletedChip deletedAt={r.deleted_at} />
        </div>
      ),
    },
    {
      label: "Pair",
      fnDataIndex: (r) => r.pair_id,
      render: (r) => formatPairLabel({ player_1: r.player1, player_2: r.player2 }, "Unknown"),
    },
    {
      label: "Gross",
      fnDataIndex: (r) => r.gross_amount,
      render: (r) => formatCurrency(r.gross_amount),
    },
    {
      label: "Shuttle deduction",
      fnDataIndex: (r) => r.shuttle_deduction,
      render: (r) => (
        <span className="text-secondary">
          {r.shuttle_deduction > 0 ? `− ${formatCurrency(r.shuttle_deduction)}` : "—"}
        </span>
      ),
    },
    {
      label: "Net",
      fnDataIndex: (r) => r.net_amount,
      render: (r) => <span className="font-semibold">{formatCurrency(r.net_amount)}</span>,
    },
    {
      label: "Values",
      fnDataIndex: (r) => (r.paid_at ? "frozen" : "live"),
      render: (r) =>
        r.paid_at ? <Chip color="neutral">Frozen</Chip> : <Chip color="info">Live</Chip>,
    },
    {
      label: "Payout",
      fnDataIndex: (r) => r.paid_at ?? r.voided_at ?? "",
      render: (r) => (
        <div className="flex flex-col gap-1">
          {r.paid_at ? (
            <div className="flex items-center gap-2">
              <Chip color="success">Paid</Chip>
              <span className="text-secondary text-sm">{formatDateTime(r.paid_at)}</span>
            </div>
          ) : (
            <div>
              <Chip color="warning">Unpaid</Chip>
            </div>
          )}
          {r.voided_at && (
            <span className="text-secondary text-sm">
              Last voided {formatDateTime(r.voided_at)}
            </span>
          )}
        </div>
      ),
    },
    {
      label: "",
      fnDataIndex: (r) => r.id,
      render: (r) => (
        <div className="flex items-center justify-end gap-2">
          {!r.deleted_at && r.paid_at && (
            <>
              <span className="text-secondary text-sm">Locked: void to edit</span>
              <Button
                variant="outlined"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:rotate-ccw" className="w-4 h-4" />}
                onClick={() => setVoidId(r.id)}
              >
                Void Payout
              </Button>
            </>
          )}
          {!r.deleted_at && !r.paid_at && (
            <>
              <Button
                variant="outlined"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:banknote" className="w-4 h-4" />}
                onClick={() => setMarkPaidId(r.id)}
              >
                Mark as Paid
              </Button>
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
                aria-label="Edit"
                onClick={() => setUpdateRank(r)}
              />
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                aria-label="Delete"
                onClick={() => setDeleteId(r.id)}
              />
            </>
          )}
          {r.deleted_at && !r.paid_at && (
            <Button
              variant="outlined"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
              aria-label="Restore"
              onClick={() => setRestoreId(r.id)}
            >
              Restore
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      {linkedRankId && (
        <PrizeRankDetail
          id={linkedRankId}
          tournamentId={tournamentId}
          onClose={() => navigate({ search: {}, replace: true })}
        />
      )}
      <CreatePrizeRank
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        tournamentId={tournamentId}
      />
      <UpdatePrizeRank
        isOpen={!!updateRank}
        onClose={() => setUpdateRank(null)}
        tournamentId={tournamentId}
        prizeRank={updateRank}
      />
      <DeletePrizeRank
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        id={deleteId ?? ""}
        tournamentId={tournamentId}
      />
      <MarkPrizeRankPaid
        isOpen={!!markPaidId}
        onClose={() => setMarkPaidId(null)}
        id={markPaidId ?? ""}
        tournamentId={tournamentId}
      />
      <VoidPrizeRankPayout
        isOpen={!!voidId}
        onClose={() => setVoidId(null)}
        id={voidId ?? ""}
        tournamentId={tournamentId}
      />
      <RestorePrizeRank
        isOpen={!!restoreId}
        onClose={() => setRestoreId(null)}
        id={restoreId ?? ""}
        tournamentId={tournamentId}
      />

      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Prize Ranks</h1>
            <p className="text-secondary mt-2">
              Placements with gross prize, shuttle deduction and net payout. Unpaid values are live;
              paid values are frozen.
            </p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
            disabled={!tournamentId}
          >
            Place Pair
          </Button>
        </div>
      </div>

      <div className="mb-4">
        <ShowDeletedToggle
          checked={includeDeleted}
          onChange={(checked) => {
            setIncludeDeleted(checked);
            setPage(1);
          }}
        />
      </div>

      <Table
        tableId="prize-ranks"
        columns={columns}
        dataSource={ranks}
        isLoading={isLoading}
        emptyText={tournamentId ? "No prize ranks found." : "No active tournament selected."}
        pagination={{
          total: data?.data.total ?? 0,
          currentPage: page,
          onChangeCurrentPage: (p) => setPage(p),
          pageSize,
          onChangePageSize: (s) => {
            setPageSize(s);
            setPage(1);
          },
          hideOnOnePage: true,
        }}
      />
    </>
  );
}
