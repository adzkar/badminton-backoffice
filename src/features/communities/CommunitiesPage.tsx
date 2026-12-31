import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useGetCommunities } from "@/services/communities";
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
import { formatDate } from "@/utils/date";
import type { CommunityDataSource } from "./type";
import { CreateCommunity } from "./CreateCommunity";
import { UpdateCommunity } from "./UpdateCommunity";
import { DeleteCommunity } from "./DeleteCommunity";
import { DetailCommunity } from "./DetailCommunity";
import { RestoreCommunity } from "./RestoreCommunity";

/**
 * Community list (search, pagination) with create, update, delete and detail dialogs.
 * When an unfiltered load succeeds with no rows, the empty state explains that players belong
 * to a community and offers New Community as the next step.
 *
 * Admins and superadmins can toggle "Show deleted" (off by default, changes `include_deleted` and the
 * query key) and restore a soft-deleted community. Deleted rows show a `DeletedChip` and keep only
 * Detail and Restore. Other roles never see deleted rows or Restore.
 *
 * Below `lg` rows render as cards (Table `cardLayout`): name, deleted chip, created/updated dates, and a
 * Detail button. Edit and Delete sit in the card menu; deleted cards have no menu and show Restore next
 * to Detail.
 *
 * Route: `/communities` (see `docs/map/routes.md`).
 * Services: `communities`.
 */
export function CommunitiesPage() {
  const tournamentId = useActiveTournament();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updateCommunityId, setUpdateCommunityId] = useState<string | null>(null);
  const [detailCommunityId, setDetailCommunityId] = useState<string | null>(null);
  const [deleteCommunityId, setDeleteCommunityId] = useState<string | null>(null);
  const [restoreCommunityId, setRestoreCommunityId] = useState<string | null>(null);
  const [menuCommunityId, setMenuCommunityId] = useState<string | null>(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const { data: profileData } = useGetProfile();
  const roles = profileData?.data?.roles ?? [];
  const canRestore = roles.includes(ROLES.SUPERADMIN) || roles.includes(ROLES.ADMIN);
  const showDeleted = canRestore && includeDeleted;

  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError } = useGetCommunities(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
    include_deleted: showDeleted || undefined,
  });

  const communities: CommunityDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;
  // Guide to the next step only for a truly empty list, not an empty search or filter.
  const isFirstRun =
    !isError && data?.data.total === 0 && !search && !debouncedSearch && !showDeleted;

  const communityColumns: TableColumn<CommunityDataSource>[] = [
    {
      label: "Name",
      fnDataIndex: (r) => r.name,
      render: (r) => (
        <div className="flex items-center gap-2">
          <span>{r.name}</span>
          <DeletedChip deletedAt={r.deleted_at} />
        </div>
      ),
    },
    {
      label: "Created At",
      fnDataIndex: (r) => r.created_at,
      render: (r) => <span className="text-secondary">{formatDate(r.created_at)}</span>,
    },
    {
      label: "Updated At",
      fnDataIndex: (r) => r.updated_at,
      render: (r) => <span className="text-secondary">{formatDate(r.updated_at)}</span>,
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
            onClick={() => setDetailCommunityId(r.id)}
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
                onClick={() => setRestoreCommunityId(r.id)}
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
                onClick={() => setUpdateCommunityId(r.id)}
              />
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                aria-label="Delete"
                onClick={() => setDeleteCommunityId(r.id)}
              />
            </>
          )}
        </div>
      ),
    },
  ];

  const openFromMenu = (open: () => void) => {
    setMenuCommunityId(null);
    open();
  };

  const cardLayout: TableCardLayout<CommunityDataSource> = {
    below: "lg",
    title: (r) => <div className="wrap-anywhere">{r.name}</div>,
    status: (r) => (r.deleted_at ? <DeletedChip deletedAt={r.deleted_at} /> : null),
    facts: [
      { label: "Created", render: (r) => formatDate(r.created_at) },
      { label: "Updated", render: (r) => formatDate(r.updated_at) },
    ],
    primaryAction: (r) => (
      <div className="flex flex-wrap gap-2 [&>*]:flex-auto">
        <Button
          variant="outlined"
          color="primary"
          icon={<Icon icon="lucide:info" className="w-4 h-4" />}
          onClick={() => setDetailCommunityId(r.id)}
        >
          Detail
        </Button>
        {r.deleted_at && canRestore && (
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
            onClick={() => setRestoreCommunityId(r.id)}
          >
            Restore
          </Button>
        )}
      </div>
    ),
    menu: (r) =>
      r.deleted_at ? null : (
        <Popover
          id={`community-menu-${r.id}`}
          position="bottom-left"
          isOpen={menuCommunityId === r.id}
          onOpenChange={(open) =>
            setMenuCommunityId((current) => (open ? r.id : current === r.id ? null : current))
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
              onClick={() => openFromMenu(() => setUpdateCommunityId(r.id))}
            >
              Edit
            </Button>
            <Button
              variant="text"
              color="danger"
              onClick={() => openFromMenu(() => setDeleteCommunityId(r.id))}
            >
              Delete
            </Button>
          </div>
        </Popover>
      ),
  };

  return (
    <>
      <CreateCommunity
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        tournamentId={tournamentId}
      />
      <UpdateCommunity
        isOpen={!!updateCommunityId}
        onClose={() => setUpdateCommunityId(null)}
        id={updateCommunityId ?? ""}
        tournamentId={tournamentId}
      />
      <DeleteCommunity
        isOpen={!!deleteCommunityId}
        onClose={() => setDeleteCommunityId(null)}
        id={deleteCommunityId ?? ""}
        tournamentId={tournamentId}
      />
      <RestoreCommunity
        isOpen={!!restoreCommunityId}
        onClose={() => setRestoreCommunityId(null)}
        id={restoreCommunityId ?? ""}
        tournamentId={tournamentId}
      />
      <DetailCommunity
        isOpen={!!detailCommunityId}
        onClose={() => setDetailCommunityId(null)}
        id={detailCommunityId ?? ""}
        tournamentId={tournamentId}
      />

      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Communities</h1>
            <p className="text-secondary mt-2">Manage communities for the active tournament.</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
          >
            New Community
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="max-w-sm flex-1">
          <Input
            name="search"
            type="text"
            placeholder="Search communities..."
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
        tableId="communities"
        cardLayout={cardLayout}
        columns={communityColumns}
        dataSource={communities}
        isLoading={isLoading}
        emptyText={
          isFirstRun
            ? "No communities yet. Add one first: every player belongs to a community."
            : "No communities found."
        }
        emptyAction={
          isFirstRun && <Button onClick={() => setIsCreateOpen(true)}>New Community</Button>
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
