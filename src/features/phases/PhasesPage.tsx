import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "@tanstack/react-router";
import { ShowDeletedToggle } from "@/components/showDeletedToggle/ShowDeletedToggle";
import { DeletedChip } from "@/components/showDeletedToggle/DeletedChip";
import { useGetPhases } from "@/services/phases";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import { Chip } from "@/components/chip/Chip";
import { Popover } from "@/components/popover/Popover";
import type { TableColumn, TableCardLayout } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import type { PhaseDataSource } from "./type";
import { PHASE_TYPE_COLOR } from "./type";
import { CreatePhase } from "./CreatePhase";
import { UpdatePhase } from "./UpdatePhase";
import { DeletePhase } from "./DeletePhase";
import { RestorePhase } from "./RestorePhase";
import { DetailPhase } from "./DetailPhase";
import { useMessages } from "@/i18n/locale";
import { phases } from "@/i18n/messages/phases";

/**
 * Phase list with create, update, delete and detail dialogs; links to each phase's rounds.
 * When an unfiltered load succeeds with no rows, the empty state offers New Phase as the next step.
 * "Show deleted" (off by default) sets `include_deleted` and the query key; deleted rows show a
 * `DeletedChip` and Restore instead of edit/delete.
 *
 * Below `lg` rows render as cards (Table `cardLayout`): name, status, type and order, with Rounds and
 * Detail buttons (plus Restore on deleted cards). Edit and Delete sit in the card menu.
 *
 * Route: `/phases` (see `docs/map/routes.md`).
 * Services: `phases`.
 */
export function PhasesPage() {
  const navigate = useNavigate();
  const t = useMessages(phases);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updatePhaseId, setUpdatePhaseId] = useState<string | null>(null);
  const [detailPhaseId, setDetailPhaseId] = useState<string | null>(null);
  const [deletePhaseId, setDeletePhaseId] = useState<string | null>(null);
  const [restorePhaseId, setRestorePhaseId] = useState<string | null>(null);
  const [menuPhaseId, setMenuPhaseId] = useState<string | null>(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const debouncedSearch = useDebounce(search);

  const tournamentId = useActiveTournament();

  const { data, isLoading, isError } = useGetPhases(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
    include_deleted: includeDeleted || undefined,
  });

  const rows: PhaseDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;
  // Guide to the next step only for a truly empty list, not an empty search or filter.
  const isFirstRun =
    !isError && data?.data.total === 0 && !search && !debouncedSearch && !includeDeleted;

  const phaseColumns: TableColumn<PhaseDataSource>[] = [
    {
      label: t.columns.name,
      fnDataIndex: (r) => r.name,
    },
    {
      label: t.columns.type,
      fnDataIndex: (r) => r.phase_type,
      render: (r) => (
        <Chip color={PHASE_TYPE_COLOR[r.phase_type] ?? "neutral"}>
          {t.types[r.phase_type] ?? r.phase_type}
        </Chip>
      ),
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
            icon={<Icon icon="lucide:list" className="w-4 h-4" />}
            aria-label={t.rounds}
            onClick={() => navigate({ to: "/rounds/$phaseId", params: { phaseId: r.id } })}
          >
            {t.rounds}
          </Button>
          <Button
            variant="outlined"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:info" className="w-4 h-4" />}
            aria-label={t.detail}
            onClick={() => setDetailPhaseId(r.id)}
          >
            {t.detail}
          </Button>
          {r.deleted_at ? (
            <Button
              variant="outlined"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
              aria-label={t.restore}
              onClick={() => setRestorePhaseId(r.id)}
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
                onClick={() => setUpdatePhaseId(r.id)}
              />
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                aria-label={t.delete}
                onClick={() => setDeletePhaseId(r.id)}
              />
            </>
          )}
        </div>
      ),
    },
  ];

  const openFromMenu = (open: () => void) => {
    setMenuPhaseId(null);
    open();
  };

  const cardLayout: TableCardLayout<PhaseDataSource> = {
    below: "lg",
    title: (r) => <div className="wrap-anywhere">{r.name}</div>,
    status: (r) =>
      r.deleted_at ? (
        <DeletedChip deletedAt={r.deleted_at} />
      ) : (
        <span className="text-success">{t.active}</span>
      ),
    facts: [
      {
        label: t.columns.type,
        render: (r) => (
          <div>
            <Chip color={PHASE_TYPE_COLOR[r.phase_type] ?? "neutral"}>
              {t.types[r.phase_type] ?? r.phase_type}
            </Chip>
          </div>
        ),
      },
      { label: t.columns.order, render: (r) => r.sequence },
    ],
    primaryAction: (r) => (
      <div className="flex flex-wrap gap-2 [&>*]:flex-auto">
        <Button
          variant="outlined"
          color="primary"
          icon={<Icon icon="lucide:list" className="w-4 h-4" />}
          onClick={() => navigate({ to: "/rounds/$phaseId", params: { phaseId: r.id } })}
        >
          {t.rounds}
        </Button>
        <Button
          variant="outlined"
          color="primary"
          icon={<Icon icon="lucide:info" className="w-4 h-4" />}
          onClick={() => setDetailPhaseId(r.id)}
        >
          {t.detail}
        </Button>
        {r.deleted_at && (
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
            onClick={() => setRestorePhaseId(r.id)}
          >
            {t.restore}
          </Button>
        )}
      </div>
    ),
    menu: (r) =>
      r.deleted_at ? null : (
        <Popover
          id={`phase-menu-${r.id}`}
          position="bottom-left"
          isOpen={menuPhaseId === r.id}
          onOpenChange={(open) =>
            setMenuPhaseId((current) => (open ? r.id : current === r.id ? null : current))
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
              onClick={() => openFromMenu(() => setUpdatePhaseId(r.id))}
            >
              {t.edit}
            </Button>
            <Button
              variant="text"
              color="danger"
              onClick={() => openFromMenu(() => setDeletePhaseId(r.id))}
            >
              {t.delete}
            </Button>
          </div>
        </Popover>
      ),
  };

  return (
    <>
      <CreatePhase
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        tournamentId={tournamentId}
      />
      <UpdatePhase
        isOpen={!!updatePhaseId}
        onClose={() => setUpdatePhaseId(null)}
        id={updatePhaseId ?? ""}
        tournamentId={tournamentId}
      />
      <DeletePhase
        isOpen={!!deletePhaseId}
        onClose={() => setDeletePhaseId(null)}
        id={deletePhaseId ?? ""}
        tournamentId={tournamentId}
      />
      <RestorePhase
        isOpen={!!restorePhaseId}
        onClose={() => setRestorePhaseId(null)}
        id={restorePhaseId ?? ""}
        tournamentId={tournamentId}
      />
      <DetailPhase
        isOpen={!!detailPhaseId}
        onClose={() => setDetailPhaseId(null)}
        id={detailPhaseId ?? ""}
        tournamentId={tournamentId}
      />

      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">{t.title}</h1>
            <p className="text-secondary mt-2">{t.subtitle}</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
            disabled={!tournamentId}
          >
            {t.newPhase}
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
        tableId="phases"
        cardLayout={cardLayout}
        columns={phaseColumns}
        dataSource={rows}
        isLoading={isLoading}
        emptyText={isFirstRun ? t.firstRun : tournamentId ? t.empty : t.noTournament}
        emptyAction={
          isFirstRun && <Button onClick={() => setIsCreateOpen(true)}>{t.newPhase}</Button>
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
