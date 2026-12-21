import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useGetUsers } from "@/services/users";
import { useGetProfile } from "@/services/auth";
import { ROLES } from "@/constants/auth";
import { Button } from "@/components/button/Button";
import { Chip } from "@/components/chip/Chip";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import { ShowDeletedToggle } from "@/components/showDeletedToggle/ShowDeletedToggle";
import { DeletedChip } from "@/components/showDeletedToggle/DeletedChip";
import { Popover } from "@/components/popover/Popover";
import type { TableColumn, TableCardLayout } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import type { User } from "@/types/users";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import { formatDate } from "@/utils/date";
import { getRoleColor, formatRole } from "./utils";
import { CreateUser } from "./CreateUser";
import { UpdateUser } from "./UpdateUser";
import { DeleteUser } from "./DeleteUser";
import { DetailUser } from "./DetailUser";
import { RestoreUser } from "./RestoreUser";

/**
 * User management with role selection (superadmin only in the menu).
 *
 * Superadmins can toggle "Show deleted" (off by default, changes `include_deleted` and the query
 * key) and restore a soft-deleted user. Deleted rows show a `DeletedChip` and keep only Detail and
 * Restore. Other roles never see the toggle or Restore.
 *
 * Below `lg` rows render as cards (Table `cardLayout`): name, role and deleted chips, email, tournament
 * count and created date, with a Detail button (Restore beside it on deleted cards for superadmins).
 * Edit and Delete sit in the card menu.
 *
 * Route: `/users` (see `docs/map/routes.md`).
 * Services: `users`, `roles`, `tournaments`.
 */
export function UsersPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updateUserId, setUpdateUserId] = useState<string | null>(null);
  const [detailUserId, setDetailUserId] = useState<string | null>(null);
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);
  const [restoreUserId, setRestoreUserId] = useState<string | null>(null);
  const [menuUserId, setMenuUserId] = useState<string | null>(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const { data: profileData } = useGetProfile();
  const isSuperadmin = (profileData?.data?.roles ?? []).includes(ROLES.SUPERADMIN);
  const showDeleted = isSuperadmin && includeDeleted;

  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useGetUsers({
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
    include_deleted: showDeleted || undefined,
  });

  const users = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id) as (User & {
      key: string;
    })[];
  }, [data]);
  const total = data?.data.total ?? 0;

  const userColumns: TableColumn<User & { key: string }>[] = [
    {
      label: "Name",
      fnDataIndex: (r) => r.name,
    },
    {
      label: "Email",
      fnDataIndex: (r) => r.email,
    },
    {
      label: "Roles",
      fnDataIndex: (r) => r.roles.length,
      render: (r) => (
        <div className="flex gap-1 flex-wrap">
          {r.roles.map((role, index) => (
            <Chip key={index} color={getRoleColor(role)}>
              {formatRole(role)}
            </Chip>
          ))}
          <DeletedChip deletedAt={r.deleted_at} />
        </div>
      ),
    },
    {
      label: "Tournaments",
      fnDataIndex: (r) => r.tournament_ids.length,
      render: (r) => (
        <span className="text-secondary">
          {r.tournament_ids.length} tournament
          {r.tournament_ids.length !== 1 ? "s" : ""}
        </span>
      ),
    },
    {
      label: "Created At",
      fnDataIndex: (r) => r.created_at,
      render: (r) => <span className="text-secondary">{formatDate(r.created_at)}</span>,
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
            onClick={() => setDetailUserId(r.id)}
          >
            Detail
          </Button>
          {r.deleted_at ? (
            isSuperadmin && (
              <Button
                variant="outlined"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
                aria-label="Restore"
                onClick={() => setRestoreUserId(r.id)}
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
                onClick={() => setUpdateUserId(r.id)}
              />
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                aria-label="Delete"
                onClick={() => setDeleteUserId(r.id)}
              />
            </>
          )}
        </div>
      ),
    },
  ];

  const openFromMenu = (open: () => void) => {
    setMenuUserId(null);
    open();
  };

  const cardLayout: TableCardLayout<User & { key: string }> = {
    below: "lg",
    title: (r) => <div className="wrap-anywhere">{r.name}</div>,
    status: (r) => <DeletedChip deletedAt={r.deleted_at} />,
    facts: [
      { label: "Email", render: (r) => <span className="wrap-anywhere">{r.email}</span> },
      {
        label: "Roles",
        render: (r) => (
          <div className="flex gap-1 flex-wrap">
            {r.roles.map((role, index) => (
              <Chip key={index} color={getRoleColor(role)}>
                {formatRole(role)}
              </Chip>
            ))}
          </div>
        ),
      },
      {
        label: "Tournaments",
        render: (r) =>
          `${r.tournament_ids.length} tournament${r.tournament_ids.length !== 1 ? "s" : ""}`,
      },
      { label: "Created", render: (r) => formatDate(r.created_at) },
    ],
    primaryAction: (r) => (
      <div className="flex flex-wrap gap-2 [&>*]:flex-auto">
        <Button
          variant="outlined"
          color="primary"
          icon={<Icon icon="lucide:info" className="w-4 h-4" />}
          onClick={() => setDetailUserId(r.id)}
        >
          Detail
        </Button>
        {r.deleted_at && isSuperadmin && (
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
            onClick={() => setRestoreUserId(r.id)}
          >
            Restore
          </Button>
        )}
      </div>
    ),
    menu: (r) =>
      r.deleted_at ? null : (
        <Popover
          id={`user-menu-${r.id}`}
          position="bottom-left"
          isOpen={menuUserId === r.id}
          onOpenChange={(open) =>
            setMenuUserId((current) => (open ? r.id : current === r.id ? null : current))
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
              onClick={() => openFromMenu(() => setUpdateUserId(r.id))}
            >
              Edit
            </Button>
            <Button
              variant="text"
              color="danger"
              onClick={() => openFromMenu(() => setDeleteUserId(r.id))}
            >
              Delete
            </Button>
          </div>
        </Popover>
      ),
  };

  return (
    <>
      <CreateUser isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
      <UpdateUser
        isOpen={!!updateUserId}
        onClose={() => setUpdateUserId(null)}
        id={updateUserId ?? ""}
      />
      <DeleteUser
        isOpen={!!deleteUserId}
        onClose={() => setDeleteUserId(null)}
        id={deleteUserId ?? ""}
      />
      <RestoreUser
        isOpen={!!restoreUserId}
        onClose={() => setRestoreUserId(null)}
        id={restoreUserId ?? ""}
      />
      <DetailUser
        isOpen={!!detailUserId}
        onClose={() => setDetailUserId(null)}
        id={detailUserId ?? ""}
      />

      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Users</h1>
            <p className="text-secondary mt-2">Manage all users across the system.</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
          >
            New User
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="max-w-sm flex-1">
          <Input
            name="search"
            type="text"
            placeholder="Search users..."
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
        tableId="users"
        cardLayout={cardLayout}
        columns={userColumns}
        dataSource={users}
        isLoading={isLoading}
        emptyText="No users found."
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
