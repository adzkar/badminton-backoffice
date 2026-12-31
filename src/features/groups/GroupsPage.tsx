import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { Link } from "@tanstack/react-router";
import { ShowDeletedToggle } from "@/components/showDeletedToggle/ShowDeletedToggle";
import { DeletedChip } from "@/components/showDeletedToggle/DeletedChip";
import { useGetGroups } from "@/services/groups";
import { useGetPlayerPairs } from "@/services/player-pairs";
import { useGetProfile } from "@/services/auth";
import { ROLES } from "@/constants/auth";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import { Popover } from "@/components/popover/Popover";
import type { TableColumn, TableCardLayout } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import { formatDate } from "@/utils/date";
import type { GroupDataSource } from "./type";
import { CreateGroup } from "./CreateGroup";
import { UpdateGroup } from "./UpdateGroup";
import { DeleteGroup } from "./DeleteGroup";
import { RestoreGroup } from "./RestoreGroup";
import { DetailGroup } from "./DetailGroup";
import { memberColumns } from "./columns";

/**
 * Group list with create, update, delete and detail dialogs. When an unfiltered load succeeds
 * with no rows, the empty state points to Player Pairs while no pair exists and otherwise offers
 * New Group; it stays neutral while the pair count is unknown.
 * "Show deleted" (off by default) sets `include_deleted` and the query key; deleted rows show a
 * `DeletedChip` and only Restore.
 *
 * Below `lg` rows render as cards (Table `cardLayout`): name, status, member count, created date and a
 * Detail button (the dialog lists the member pairs, since expandable rows are not rendered in card
 * mode). Edit and Delete sit in the card menu; deleted cards have no menu and show Restore next to Detail.
 *
 * Route: `/groups` (see `docs/map/routes.md`).
 * Services: `groups`, `player-pairs`, `auth`.
 */
export function GroupsPage() {
  const tournamentId = useActiveTournament();
  const { data: profileData } = useGetProfile();
  const roles = profileData?.data?.roles ?? [];
  const canReadAdminLists = roles.includes(ROLES.SUPERADMIN) || roles.includes(ROLES.ADMIN);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updateGroupId, setUpdateGroupId] = useState<string | null>(null);
  const [detailGroupId, setDetailGroupId] = useState<string | null>(null);
  const [deleteGroupId, setDeleteGroupId] = useState<string | null>(null);
  const [restoreGroupId, setRestoreGroupId] = useState<string | null>(null);
  const [menuGroupId, setMenuGroupId] = useState<string | null>(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading, isError } = useGetGroups(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
    include_deleted: includeDeleted || undefined,
  });

  const groups: GroupDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;
  const { data: pairCount } = useGetPlayerPairs(canReadAdminLists ? tournamentId : "", {
    page: 1,
    page_size: 1,
  });
  // Guide to the next step only for a truly empty list, not an empty search or filter.
  const isFirstRun =
    !isError && data?.data.total === 0 && !search && !debouncedSearch && !includeDeleted;
  const pairTotal = pairCount?.data.total;
  const needsPairs = isFirstRun && pairTotal === 0;
  const canCreateGroup = isFirstRun && pairTotal !== undefined && pairTotal > 0;

  const groupColumns: TableColumn<GroupDataSource>[] = [
    {
      label: "Name",
      fnDataIndex: (r) => r.name,
    },
    {
      label: "Members",
      fnDataIndex: (r) => r.id,
      render: (r) => <span className="text-secondary">{r.members.length} pairs</span>,
    },
    {
      label: "Created At",
      fnDataIndex: (r) => r.created_at,
      render: (r) => <span className="text-secondary">{formatDate(r.created_at)}</span>,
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
            onClick={() => setDetailGroupId(r.id)}
          >
            Detail
          </Button>
          {r.deleted_at ? (
            <Button
              variant="outlined"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
              aria-label="Restore"
              onClick={() => setRestoreGroupId(r.id)}
            >
              Restore
            </Button>
          ) : (
            <>
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
                aria-label="Edit"
                onClick={() => setUpdateGroupId(r.id)}
              />
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                aria-label="Delete"
                onClick={() => setDeleteGroupId(r.id)}
              />
            </>
          )}
        </div>
      ),
    },
  ];

  const openFromMenu = (open: () => void) => {
    setMenuGroupId(null);
    open();
  };

  const cardLayout: TableCardLayout<GroupDataSource> = {
    below: "lg",
    title: (r) => <div className="wrap-anywhere">{r.name}</div>,
    status: (r) =>
      r.deleted_at ? (
        <DeletedChip deletedAt={r.deleted_at} />
      ) : (
        <span className="text-success">Active</span>
      ),
    facts: [
      { label: "Members", render: (r) => `${r.members.length} pairs` },
      { label: "Created", render: (r) => formatDate(r.created_at) },
    ],
    primaryAction: (r) => (
      <div className="flex flex-wrap gap-2 [&>*]:flex-auto">
        <Button
          variant="outlined"
          color="primary"
          icon={<Icon icon="lucide:info" className="w-4 h-4" />}
          onClick={() => setDetailGroupId(r.id)}
        >
          Detail
        </Button>
        {r.deleted_at && (
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
            onClick={() => setRestoreGroupId(r.id)}
          >
            Restore
          </Button>
        )}
      </div>
    ),
    menu: (r) =>
      r.deleted_at ? null : (
        <Popover
          id={`group-menu-${r.id}`}
          position="bottom-left"
          isOpen={menuGroupId === r.id}
          onOpenChange={(open) =>
            setMenuGroupId((current) => (open ? r.id : current === r.id ? null : current))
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
              onClick={() => openFromMenu(() => setUpdateGroupId(r.id))}
            >
              Edit
            </Button>
            <Button
              variant="text"
              color="danger"
              onClick={() => openFromMenu(() => setDeleteGroupId(r.id))}
            >
              Delete
            </Button>
          </div>
        </Popover>
      ),
  };

  return (
    <>
      <CreateGroup
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        tournamentId={tournamentId}
      />
      <UpdateGroup
        isOpen={!!updateGroupId}
        onClose={() => setUpdateGroupId(null)}
        id={updateGroupId ?? ""}
        tournamentId={tournamentId}
      />
      <DeleteGroup
        isOpen={!!deleteGroupId}
        onClose={() => setDeleteGroupId(null)}
        id={deleteGroupId ?? ""}
        tournamentId={tournamentId}
      />
      <RestoreGroup
        isOpen={!!restoreGroupId}
        onClose={() => setRestoreGroupId(null)}
        id={restoreGroupId ?? ""}
        tournamentId={tournamentId}
      />
      <DetailGroup
        isOpen={!!detailGroupId}
        onClose={() => setDetailGroupId(null)}
        id={detailGroupId ?? ""}
        tournamentId={tournamentId}
      />

      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Groups</h1>
            <p className="text-secondary mt-2">Manage groups for the active tournament.</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
          >
            New Group
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="max-w-sm flex-1">
          <Input
            name="search"
            type="text"
            placeholder="Search groups..."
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
        tableId="groups"
        cardLayout={cardLayout}
        columns={groupColumns}
        dataSource={groups}
        isLoading={isLoading}
        emptyText={
          needsPairs
            ? "No groups yet. Groups are made of player pairs, so create pairs first."
            : canCreateGroup
              ? "No groups yet. Create your first group."
              : isFirstRun
                ? "No groups yet."
                : "No groups found."
        }
        emptyAction={
          needsPairs ? (
            <Link to="/player-pairs" className="btn btn-primary">
              Create player pairs
            </Link>
          ) : (
            canCreateGroup && <Button onClick={() => setIsCreateOpen(true)}>New Group</Button>
          )
        }
        expandable={{
          expandedRowRender: (group) => {
            return (
              <div className="p-4 bg-[var(--color-bg-secondary)] rounded-md">
                <p className="text-sm font-medium mb-2">Members ({group.members.length} pairs)</p>
                <Table
                  tableId={`group-${group.id}-members`}
                  columns={memberColumns}
                  dataSource={group.members.map((member, index) => ({
                    ...member,
                    key: member.id,
                    index,
                  }))}
                  size="small"
                />
              </div>
            );
          },
        }}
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
