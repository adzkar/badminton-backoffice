import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useGetCourts } from "@/services/courts";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import { ShowDeletedToggle } from "@/components/showDeletedToggle/ShowDeletedToggle";
import { DeletedChip } from "@/components/showDeletedToggle/DeletedChip";
import { Popover } from "@/components/popover/Popover";
import type { TableColumn, TableCardLayout } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useGetProfile } from "@/services/auth";
import { ROLES } from "@/constants/auth";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import type { CourtDataSource } from "./type";
import { CreateCourt } from "./CreateCourt";
import { UpdateCourt } from "./UpdateCourt";
import { DeleteCourt } from "./DeleteCourt";
import { DetailCourt } from "./DetailCourt";
import { RestoreCourt } from "./RestoreCourt";

/**
 * Court list with create, update, delete and detail dialogs. When an unfiltered load succeeds
 * with no rows, the empty state offers New Court as the next step.
 *
 * Admins and superadmins can toggle "Show deleted" (off by default, changes `include_deleted` and the
 * query key) and restore a soft-deleted court. Deleted rows show a `DeletedChip` and keep only
 * Detail and Restore. Other roles never see deleted rows or Restore.
 *
 * Below `lg` rows render as cards (Table `cardLayout`): name, status, and a Detail button. Edit and
 * Delete sit in the card menu; deleted cards have no menu and show Restore next to Detail.
 *
 * Route: `/courts` (see `docs/map/routes.md`).
 * Services: `courts`.
 */
export function CourtsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updateCourtId, setUpdateCourtId] = useState<string | null>(null);
  const [detailCourtId, setDetailCourtId] = useState<string | null>(null);
  const [deleteCourtId, setDeleteCourtId] = useState<string | null>(null);
  const [restoreCourtId, setRestoreCourtId] = useState<string | null>(null);
  const [menuCourtId, setMenuCourtId] = useState<string | null>(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const { data: profileData } = useGetProfile();
  const roles = profileData?.data?.roles ?? [];
  const canRestore = roles.includes(ROLES.SUPERADMIN) || roles.includes(ROLES.ADMIN);
  const showDeleted = canRestore && includeDeleted;

  const debouncedSearch = useDebounce(search);

  const tournamentId = useActiveTournament();

  const { data, isLoading, isError } = useGetCourts(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
    include_deleted: showDeleted || undefined,
  });

  const courts: CourtDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;
  // Guide to the next step only for a truly empty list, not an empty search or filter.
  const isFirstRun =
    !isError && data?.data.total === 0 && !search && !debouncedSearch && !showDeleted;

  const courtColumns: TableColumn<CourtDataSource>[] = [
    {
      label: "Name",
      fnDataIndex: (r) => r.name,
    },
    {
      label: "Status",
      fnDataIndex: (r) => (r.deleted_at ? "deleted" : "active"),
      render: (r) =>
        r.deleted_at ? (
          <DeletedChip deletedAt={r.deleted_at} />
        ) : (
          <span className="text-success">Active</span>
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
            aria-label="Detail"
            onClick={() => setDetailCourtId(r.id)}
          >
            Detail
          </Button>
          {r.deleted_at ? (
            canRestore && (
              <Button
                variant="outlined"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
                aria-label="Restore"
                onClick={() => setRestoreCourtId(r.id)}
              >
                Restore
              </Button>
            )
          ) : (
            <>
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
                aria-label="Edit"
                onClick={() => setUpdateCourtId(r.id)}
              />
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                aria-label="Delete"
                onClick={() => setDeleteCourtId(r.id)}
              />
            </>
          )}
        </div>
      ),
    },
  ];

  const openFromMenu = (open: () => void) => {
    setMenuCourtId(null);
    open();
  };

  const cardLayout: TableCardLayout<CourtDataSource> = {
    below: "lg",
    title: (r) => <div className="wrap-anywhere">{r.name}</div>,
    status: (r) =>
      r.deleted_at ? (
        <DeletedChip deletedAt={r.deleted_at} />
      ) : (
        <span className="text-success">Active</span>
      ),
    primaryAction: (r) => (
      <div className="flex flex-wrap gap-2 [&>*]:flex-auto">
        <Button
          variant="outlined"
          color="primary"
          icon={<Icon icon="lucide:info" className="w-4 h-4" />}
          onClick={() => setDetailCourtId(r.id)}
        >
          Detail
        </Button>
        {r.deleted_at && canRestore && (
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
            onClick={() => setRestoreCourtId(r.id)}
          >
            Restore
          </Button>
        )}
      </div>
    ),
    menu: (r) =>
      r.deleted_at ? null : (
        <Popover
          id={`court-menu-${r.id}`}
          position="bottom-left"
          isOpen={menuCourtId === r.id}
          onOpenChange={(open) =>
            setMenuCourtId((current) => (open ? r.id : current === r.id ? null : current))
          }
          ariaLabel="More actions"
          trigger={
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:more-vertical" className="w-4 h-4" />}
              aria-label="More actions"
            />
          }
        >
          <div className="flex flex-col p-1 min-w-36">
            <Button
              variant="text"
              color="primary"
              onClick={() => openFromMenu(() => setUpdateCourtId(r.id))}
            >
              Edit
            </Button>
            <Button
              variant="text"
              color="danger"
              onClick={() => openFromMenu(() => setDeleteCourtId(r.id))}
            >
              Delete
            </Button>
          </div>
        </Popover>
      ),
  };

  return (
    <>
      <CreateCourt
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        tournamentId={tournamentId}
      />
      <UpdateCourt
        isOpen={!!updateCourtId}
        onClose={() => setUpdateCourtId(null)}
        id={updateCourtId ?? ""}
        tournamentId={tournamentId}
      />
      <DeleteCourt
        isOpen={!!deleteCourtId}
        onClose={() => setDeleteCourtId(null)}
        id={deleteCourtId ?? ""}
        tournamentId={tournamentId}
      />
      <RestoreCourt
        isOpen={!!restoreCourtId}
        onClose={() => setRestoreCourtId(null)}
        id={restoreCourtId ?? ""}
        tournamentId={tournamentId}
      />
      <DetailCourt
        isOpen={!!detailCourtId}
        onClose={() => setDetailCourtId(null)}
        id={detailCourtId ?? ""}
        tournamentId={tournamentId}
      />

      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Courts</h1>
            <p className="text-secondary mt-2">Manage courts for the active tournament.</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
            disabled={!tournamentId}
          >
            New Court
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="max-w-sm flex-1">
          <Input
            name="search"
            type="text"
            placeholder="Search courts..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            prefixIcon={<Icon icon="lucide:search" className="w-4 h-4" />}
          />
        </div>
        {canRestore && (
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
        tableId="courts"
        cardLayout={cardLayout}
        columns={courtColumns}
        dataSource={courts}
        isLoading={isLoading}
        emptyText={
          isFirstRun
            ? "No courts yet. Add your first court so matches can be scheduled."
            : tournamentId
              ? "No courts found."
              : "No active tournament selected."
        }
        emptyAction={isFirstRun && <Button onClick={() => setIsCreateOpen(true)}>New Court</Button>}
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
