import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Icon } from "@iconify/react";
import { useGetTournaments } from "@/services/tournaments";
import { useGetProfile } from "@/services/auth";
import { ROLES } from "@/constants/auth";
import { storage, StorageKey } from "@/utils/storage";
import { TOURNAMENT_CHANGE_EVENT } from "@/constants/tournament";
import { Button } from "@/components/button/Button";
import { Chip } from "@/components/chip/Chip";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import { ShowDeletedToggle } from "@/components/showDeletedToggle/ShowDeletedToggle";
import { DeletedChip } from "@/components/showDeletedToggle/DeletedChip";
import { Popover } from "@/components/popover/Popover";
import type { TableColumn, TableCardLayout } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import type { Tournament } from "@/types/tournaments";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import { STATUS_CONFIG, TournamentDataSource } from "./type";
import { formatDate } from "@/utils/date";
import { formatCurrency } from "@/utils/string";
import { CreateTournament } from "./CreateTournament";
import { UpdateTournament } from "./UpdateTournament";
import { DeleteTournament } from "./DeleteTournament";
import { DetailTournament } from "./DetailTournament";
import { RestoreTournament } from "./RestoreTournament";
import { INTL_LOCALE, useLocale, useMessages } from "@/i18n/locale";
import { tournaments as tournamentMessages } from "@/i18n/messages/tournaments";

/**
 * Tournament list with create, update, delete and detail dialogs. When an unfiltered load
 * succeeds with no rows, the empty state offers New Tournament as the next step.
 *
 * Superadmins can toggle "Show deleted" (off by default, changes `include_deleted` and the query
 * key) and restore a soft-deleted tournament. Deleted rows show a `DeletedChip`, keep only Detail
 * and Restore, and have no Enter, so a deleted tournament cannot become the active one. Other
 * roles never see deleted rows or Restore.
 *
 * Below `lg` rows render as cards (Table `cardLayout`): name, status chip, dates and fee, with Enter and
 * Detail buttons (Restore instead of Enter on deleted cards for superadmins). Edit and Delete sit in
 * the card menu.
 *
 * Route: `/tournaments` (see `docs/map/routes.md`).
 * Services: `tournaments`.
 */
export function TournamentsPage() {
  const navigate = useNavigate();
  const t = useMessages(tournamentMessages);
  const { locale } = useLocale();
  const dateLocale = INTL_LOCALE[locale];
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updateTournamentId, setUpdateTournamentId] = useState<string | null>(null);
  const [detailTournamentId, setDetailTournamentId] = useState<string | null>(null);
  const [deleteTournamentId, setDeleteTournamentId] = useState<string | null>(null);
  const [restoreTournamentId, setRestoreTournamentId] = useState<string | null>(null);
  const [menuTournamentId, setMenuTournamentId] = useState<string | null>(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const { data: profileData } = useGetProfile();
  const isSuperadmin = (profileData?.data?.roles ?? []).includes(ROLES.SUPERADMIN);
  const showDeleted = isSuperadmin && includeDeleted;

  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError } = useGetTournaments({
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
    include_deleted: showDeleted || undefined,
  });

  const tournaments: TournamentDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;
  // Guide to the next step only for a truly empty list, not an empty search or filter.
  const isFirstRun =
    !isError && data?.data.total === 0 && !search && !debouncedSearch && !showDeleted;

  function handleEnter(tournament: Tournament) {
    storage.set(StorageKey.ActiveTournamentId, tournament.id);
    storage.set(StorageKey.ActiveTournamentName, tournament.name);
    window.dispatchEvent(
      new CustomEvent(TOURNAMENT_CHANGE_EVENT, {
        detail: { tournamentId: tournament.id },
      }),
    );
    navigate({ to: "/" });
  }

  const tournamentColumns: TableColumn<TournamentDataSource>[] = [
    {
      label: t.fields.name,
      fnDataIndex: (r) => r.name,
    },
    {
      label: t.fields.status,
      fnDataIndex: (r) => r.status,
      render: (r) => {
        const cfg = STATUS_CONFIG[r.status];
        return (
          <div className="flex items-center gap-2">
            <Chip color={cfg.color}>{t.statuses[r.status]}</Chip>
            <DeletedChip deletedAt={r.deleted_at} />
          </div>
        );
      },
    },
    {
      label: t.fields.startDate,
      fnDataIndex: (r) => r.started_at ?? "",
      render: (r) => <span className="text-secondary">{formatDate(r.started_at, dateLocale)}</span>,
    },
    {
      label: t.fields.endDate,
      fnDataIndex: (r) => r.ended_at ?? "",
      render: (r) => <span className="text-secondary">{formatDate(r.ended_at, dateLocale)}</span>,
    },
    {
      label: t.fields.registrationFeeShort,
      fnDataIndex: (r) => r.registration_fee,
      render: (r) => <span className="text-secondary">{formatCurrency(r.registration_fee)}</span>,
    },
    {
      label: "",
      fnDataIndex: (r) => r.id,
      render: (r) => (
        <div className="flex items-center justify-end gap-2">
          {!r.deleted_at && (
            <Button
              variant="outlined"
              color="primary"
              size="small"
              onClick={() => handleEnter(r)}
              icon={<Icon icon="lucide:log-in" className="w-4 h-4" />}
            >
              {t.enter}
            </Button>
          )}
          <Button
            variant="outlined"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:info" className="w-4 h-4" />}
            aria-label={t.detail}
            onClick={() => setDetailTournamentId(r.id)}
          >
            {t.detail}
          </Button>
          {r.deleted_at ? (
            isSuperadmin && (
              <Button
                variant="outlined"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
                aria-label={t.restore}
                onClick={() => setRestoreTournamentId(r.id)}
              >
                {t.restore}
              </Button>
            )
          ) : (
            <>
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
                aria-label={t.edit}
                onClick={() => setUpdateTournamentId(r.id)}
              />
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                aria-label={t.delete}
                onClick={() => setDeleteTournamentId(r.id)}
              />
            </>
          )}
        </div>
      ),
    },
  ];

  const openFromMenu = (open: () => void) => {
    setMenuTournamentId(null);
    open();
  };

  const cardLayout: TableCardLayout<TournamentDataSource> = {
    below: "lg",
    title: (r) => <div className="wrap-anywhere">{r.name}</div>,
    status: (r) => (
      <div className="flex items-center gap-2">
        <Chip color={STATUS_CONFIG[r.status].color}>{t.statuses[r.status]}</Chip>
        <DeletedChip deletedAt={r.deleted_at} />
      </div>
    ),
    facts: [
      { label: t.fields.startDate, render: (r) => formatDate(r.started_at, dateLocale) },
      { label: t.fields.endDate, render: (r) => formatDate(r.ended_at, dateLocale) },
      { label: t.fields.registrationFeeShort, render: (r) => formatCurrency(r.registration_fee) },
    ],
    primaryAction: (r) => (
      <div className="flex flex-wrap gap-2 [&>*]:flex-auto">
        {!r.deleted_at && (
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:log-in" className="w-4 h-4" />}
            onClick={() => handleEnter(r)}
          >
            {t.enter}
          </Button>
        )}
        <Button
          variant="outlined"
          color="primary"
          icon={<Icon icon="lucide:info" className="w-4 h-4" />}
          onClick={() => setDetailTournamentId(r.id)}
        >
          {t.detail}
        </Button>
        {r.deleted_at && isSuperadmin && (
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
            onClick={() => setRestoreTournamentId(r.id)}
          >
            {t.restore}
          </Button>
        )}
      </div>
    ),
    menu: (r) =>
      r.deleted_at ? null : (
        <Popover
          id={`tournament-menu-${r.id}`}
          position="bottom-left"
          isOpen={menuTournamentId === r.id}
          onOpenChange={(open) =>
            setMenuTournamentId((current) => (open ? r.id : current === r.id ? null : current))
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
              onClick={() => openFromMenu(() => setUpdateTournamentId(r.id))}
            >
              {t.edit}
            </Button>
            <Button
              variant="text"
              color="danger"
              onClick={() => openFromMenu(() => setDeleteTournamentId(r.id))}
            >
              {t.delete}
            </Button>
          </div>
        </Popover>
      ),
  };

  return (
    <>
      <CreateTournament isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
      <UpdateTournament
        isOpen={!!updateTournamentId}
        onClose={() => setUpdateTournamentId(null)}
        id={updateTournamentId ?? ""}
      />
      <DeleteTournament
        isOpen={!!deleteTournamentId}
        onClose={() => setDeleteTournamentId(null)}
        id={deleteTournamentId ?? ""}
      />
      <RestoreTournament
        isOpen={!!restoreTournamentId}
        onClose={() => setRestoreTournamentId(null)}
        id={restoreTournamentId ?? ""}
      />
      <DetailTournament
        isOpen={!!detailTournamentId}
        onClose={() => setDetailTournamentId(null)}
        id={detailTournamentId ?? ""}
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
          >
            {t.newTournament}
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
        {isSuperadmin && (
          <ShowDeletedToggle
            checked={includeDeleted}
            onChange={(v) => {
              setIncludeDeleted(v);
              setPage(1);
            }}
          />
        )}
      </div>

      {/* Table */}
      <Table
        tableId="tournaments"
        cardLayout={cardLayout}
        columns={tournamentColumns}
        dataSource={tournaments}
        isLoading={isLoading}
        emptyText={isFirstRun ? t.firstRun : t.empty}
        emptyAction={
          isFirstRun && <Button onClick={() => setIsCreateOpen(true)}>{t.newTournament}</Button>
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
