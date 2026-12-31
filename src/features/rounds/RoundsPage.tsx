import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { Link } from "@tanstack/react-router";
import { ShowDeletedToggle } from "@/components/showDeletedToggle/ShowDeletedToggle";
import { DeletedChip } from "@/components/showDeletedToggle/DeletedChip";
import { useGetRounds } from "@/services/rounds";
import { useGetPhases } from "@/services/phases";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import { Popover } from "@/components/popover/Popover";
import type { TableColumn, TableCardLayout } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import type { RoundDataSource } from "./type";
import { CreateRound } from "./CreateRound";
import { UpdateRound } from "./UpdateRound";
import { DeleteRound } from "./DeleteRound";
import { RestoreRound } from "./RestoreRound";
import { DetailRound } from "./DetailRound";
import { useMessages } from "@/i18n/locale";
import { rounds as roundMessages } from "@/i18n/messages/rounds";

interface RoundsPageProps {
  phaseId: string;
}

/**
 * Rounds of one phase (`phaseId` from the URL). When an unfiltered load succeeds with no rows,
 * the empty state offers New Round only after the phase lookup confirms an active phase; it stays
 * neutral while that lookup is unresolved.
 * "Show deleted" (off by default) sets `include_deleted` and the query key; deleted rows show a
 * `DeletedChip` and Restore instead of edit/delete. The phase itself is looked up in the
 * `include_deleted` phase list because the detail endpoint's deleted-entity behavior is not
 * documented; write actions stay hidden until an active phase is found, so a failed or unresolved
 * lookup fails closed instead of leaving rounds editable.
 *
 * Below `lg` rows render as cards (Table `cardLayout`): name, status, order and a Detail button. Restore
 * (deleted cards) and the Edit/Delete card menu follow the same `canWriteRounds` gate as the table.
 *
 * Route: `/rounds/$phaseId` (see `docs/map/routes.md`).
 * Services: `rounds`, `phases`.
 */
export function RoundsPage({ phaseId }: RoundsPageProps) {
  const t = useMessages(roundMessages);
  const tournamentId = useActiveTournament();
  const { data: phasesData } = useGetPhases(tournamentId, {
    all: true,
    include_deleted: true,
  });
  const phase = phasesData?.data.items.find((item) => item.id === phaseId);
  const phaseName = phase?.name;
  const canWriteRounds = !!phase && !phase.deleted_at;
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updateRoundId, setUpdateRoundId] = useState<string | null>(null);
  const [detailRoundId, setDetailRoundId] = useState<string | null>(null);
  const [deleteRoundId, setDeleteRoundId] = useState<string | null>(null);
  const [restoreRoundId, setRestoreRoundId] = useState<string | null>(null);
  const [menuRoundId, setMenuRoundId] = useState<string | null>(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError } = useGetRounds(phaseId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
    include_deleted: includeDeleted || undefined,
  });

  const rounds: RoundDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;
  // Guide to the next step only for a truly empty list, not an empty search or filter.
  const isEmptyList =
    !isError && data?.data.total === 0 && !search && !debouncedSearch && !includeDeleted;
  const isFirstRun = isEmptyList && canWriteRounds;
  const isPhaseLookupPending = isEmptyList && phasesData === undefined;

  const roundColumns: TableColumn<RoundDataSource>[] = [
    {
      label: t.columns.name,
      fnDataIndex: (r) => r.name,
    },
    {
      label: t.columns.order,
      fnDataIndex: (r) => r.sequence,
    },
    {
      label: t.columns.status,
      fnDataIndex: (r) => (r.deleted_at ? "deleted" : "active"),
      render: (r) =>
        r.deleted_at ? (
          <DeletedChip deletedAt={r.deleted_at} />
        ) : (
          <span className="text-success">{t.active}</span>
        ),
    },
    {
      label: "",
      fnDataIndex: (r) => r.id,
      render: (r) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outlined"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:info" className="w-4 h-4" />}
            aria-label={t.detail}
            onClick={() => setDetailRoundId(r.id)}
          >
            {t.detail}
          </Button>
          {!canWriteRounds ? null : r.deleted_at ? (
            <Button
              variant="outlined"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
              aria-label={t.restore}
              onClick={() => setRestoreRoundId(r.id)}
            >
              {t.restore}
            </Button>
          ) : (
            <>
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
                aria-label={t.edit}
                onClick={() => setUpdateRoundId(r.id)}
              />
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                aria-label={t.delete}
                onClick={() => setDeleteRoundId(r.id)}
              />
            </>
          )}
        </div>
      ),
    },
  ];

  const openFromMenu = (open: () => void) => {
    setMenuRoundId(null);
    open();
  };

  const cardLayout: TableCardLayout<RoundDataSource> = {
    below: "lg",
    title: (r) => <div className="wrap-anywhere">{r.name}</div>,
    status: (r) =>
      r.deleted_at ? (
        <DeletedChip deletedAt={r.deleted_at} />
      ) : (
        <span className="text-success">{t.active}</span>
      ),
    facts: [{ label: t.columns.order, render: (r) => r.sequence }],
    primaryAction: (r) => (
      <div className="flex flex-wrap gap-2 [&>*]:flex-auto">
        <Button
          variant="outlined"
          color="primary"
          icon={<Icon icon="lucide:info" className="w-4 h-4" />}
          onClick={() => setDetailRoundId(r.id)}
        >
          {t.detail}
        </Button>
        {r.deleted_at && canWriteRounds && (
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
            onClick={() => setRestoreRoundId(r.id)}
          >
            {t.restore}
          </Button>
        )}
      </div>
    ),
    menu: (r) =>
      r.deleted_at || !canWriteRounds ? null : (
        <Popover
          id={`round-menu-${r.id}`}
          position="bottom-left"
          isOpen={menuRoundId === r.id}
          onOpenChange={(open) =>
            setMenuRoundId((current) => (open ? r.id : current === r.id ? null : current))
          }
          ariaLabel={t.moreActions}
          trigger={
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:more-vertical" className="w-4 h-4" />}
              aria-label={t.moreActions}
            />
          }
        >
          <div className="flex flex-col p-1 min-w-36">
            <Button
              variant="text"
              color="primary"
              onClick={() => openFromMenu(() => setUpdateRoundId(r.id))}
            >
              {t.edit}
            </Button>
            <Button
              variant="text"
              color="danger"
              onClick={() => openFromMenu(() => setDeleteRoundId(r.id))}
            >
              {t.delete}
            </Button>
          </div>
        </Popover>
      ),
  };

  return (
    <>
      <CreateRound isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} phaseId={phaseId} />
      <UpdateRound
        isOpen={!!updateRoundId}
        onClose={() => setUpdateRoundId(null)}
        id={updateRoundId ?? ""}
        phaseId={phaseId}
      />
      <DeleteRound
        isOpen={!!deleteRoundId}
        onClose={() => setDeleteRoundId(null)}
        id={deleteRoundId ?? ""}
        phaseId={phaseId}
      />
      <RestoreRound
        isOpen={!!restoreRoundId}
        onClose={() => setRestoreRoundId(null)}
        id={restoreRoundId ?? ""}
        phaseId={phaseId}
      />
      <DetailRound
        isOpen={!!detailRoundId}
        onClose={() => setDetailRoundId(null)}
        id={detailRoundId ?? ""}
        phaseId={phaseId}
      />

      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <Link
          to="/phases"
          className="inline-flex items-center gap-1 text-sm text-secondary hover:text-[var(--color-text-primary)] mb-4 transition-colors"
        >
          <Icon icon="lucide:arrow-left" className="w-4 h-4" />
          {t.backToPhases}
        </Link>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">{t.title}</h1>
            <p className="text-secondary mt-2">{t.subtitle(phaseName ?? phaseId)}</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
            disabled={!phaseId || !canWriteRounds}
          >
            {t.newRound}
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="max-w-sm flex-1">
          <Input
            name="search"
            type="text"
            placeholder={t.searchPlaceholder}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            prefixIcon={<Icon icon="lucide:search" className="w-4 h-4" />}
          />
        </div>
        <ShowDeletedToggle
          checked={includeDeleted}
          onChange={(v) => {
            setIncludeDeleted(v);
            setPage(1);
          }}
        />
      </div>

      {/* Table */}
      <Table
        tableId="rounds"
        cardLayout={cardLayout}
        columns={roundColumns}
        dataSource={rounds}
        isLoading={isLoading}
        emptyText={
          isFirstRun
            ? t.firstRun
            : isPhaseLookupPending
              ? t.noRoundsYet
              : phaseId
                ? t.empty
                : t.noPhase
        }
        emptyAction={
          isFirstRun && <Button onClick={() => setIsCreateOpen(true)}>{t.newRound}</Button>
        }
        pagination={{
          total,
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
