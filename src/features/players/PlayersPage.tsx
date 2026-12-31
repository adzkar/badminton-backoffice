import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { Link } from "@tanstack/react-router";
import { useCommunitiesInfinite } from "@/services/communities/useCommunitiesInfinite";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { Select } from "@/components/input/Select";
import { Table } from "@/components/table/Table";
import { ShowDeletedToggle } from "@/components/showDeletedToggle/ShowDeletedToggle";
import { DeletedChip } from "@/components/showDeletedToggle/DeletedChip";
import type { TableColumn, TableCardLayout } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useGetProfile } from "@/services/auth";
import { useGetCommunities } from "@/services/communities";
import { useGetPlayers } from "@/services/players";
import { ROLES } from "@/constants/auth";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import { formatDate } from "@/utils/date";
import { Chip } from "@/components/chip/Chip";
import type { PlayerDataSource } from "./type";
import { CreatePlayer } from "./CreatePlayer";
import { UpdatePlayer } from "./UpdatePlayer";
import { DeletePlayer } from "./DeletePlayer";
import { DetailPlayer } from "./DetailPlayer";
import { RegisterPlayer } from "./RegisterPlayer";
import { UnregisterPlayer } from "./UnregisterPlayer";
import { PlayerQRModal } from "./PlayerQRModal";
import { RestorePlayer } from "./RestorePlayer";
import type { SelectOption } from "@/components/input/types";
import { Tooltip } from "@/components/tooltip/Tooltip";
import { Popover } from "@/components/popover/Popover";

/**
 * Player list with search and community filter; create, update, delete, detail, register/unregister for the active tournament, and the player QR modal.
 * When an unfiltered load succeeds with no rows, the empty state points to Communities while no
 * community exists and otherwise offers New Player; it stays neutral while the community count is unknown.
 * Admins and superadmins can toggle "Show deleted" (off by default, changes `include_deleted` and the query key) and restore a soft-deleted player.
 * Deleted rows show a `DeletedChip` and keep only Detail and Restore (no edit, delete, register or QR); other roles never see deleted rows or Restore.
 * Below `lg` rows render as cards (Table `cardLayout`) with labelled Register/Unregister and QR buttons, so no action depends on a tooltip; deleted cards use Restore as the primary action.
 *
 * Route: `/players` (see `docs/map/routes.md`).
 * Services: `players`, `player-registration`, `communities`, `auth`.
 */
export function PlayersPage() {
  const tournamentId = useActiveTournament();

  const [search, setSearch] = useState("");
  const [communityId, setCommunityId] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updatePlayerId, setUpdatePlayerId] = useState<string | null>(null);
  const [detailPlayerId, setDetailPlayerId] = useState<string | null>(null);
  const [deletePlayerId, setDeletePlayerId] = useState<string | null>(null);
  const [registerPlayerId, setRegisterPlayerId] = useState<string | null>(null);
  const [unregisterPlayerId, setUnregisterPlayerId] = useState<string | null>(null);
  const [qrPlayer, setQrPlayer] = useState<{ id: string; name: string } | null>(null);
  const [menuPlayerId, setMenuPlayerId] = useState<string | null>(null);
  const [restorePlayerId, setRestorePlayerId] = useState<string | null>(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const { data: profileData } = useGetProfile();
  const roles = profileData?.data?.roles ?? [];
  const canRestore = roles.includes(ROLES.SUPERADMIN) || roles.includes(ROLES.ADMIN);
  const showDeleted = canRestore && includeDeleted;

  const debouncedSearch = useDebounce(search);

  const [communitySearch, setCommunitySearch] = useState("");
  const debouncedCommunitySearch = useDebounce(communitySearch);

  const {
    communities,
    isLoading: isCommunitiesLoading,
    isLoadingMore: isCommunitiesLoadingMore,
    hasMore: hasMoreCommunities,
    loadMore: loadMoreCommunities,
  } = useCommunitiesInfinite({
    tournamentId,
    search: debouncedCommunitySearch,
  });

  const communityOptions: SelectOption<string>[] = useMemo(() => {
    return [
      { value: "", label: "All Communities" },
      ...communities.map((community) => ({
        value: community.id,
        label: community.name,
      })),
    ];
  }, [communities]);

  const { data, isLoading, isError } = useGetPlayers(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
    community_id: communityId || undefined,
    include_deleted: showDeleted || undefined,
  });

  const players: PlayerDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;
  const { data: communityCount } = useGetCommunities(canRestore ? tournamentId : "", {
    page: 1,
    page_size: 1,
  });
  // Guide to the next step only for a truly empty list, not an empty search or filter.
  const isFirstRun =
    !isError &&
    data?.data.total === 0 &&
    !search &&
    !debouncedSearch &&
    !showDeleted &&
    !communityId;
  const communityTotal = communityCount?.data.total;
  const needsCommunity = isFirstRun && communityTotal === 0;
  const canCreatePlayer = isFirstRun && communityTotal !== undefined && communityTotal > 0;

  const playerColumns: TableColumn<PlayerDataSource>[] = [
    {
      label: "Name",
      fnDataIndex: (r) => r.name,
    },
    {
      label: "Community",
      fnDataIndex: (r) => r.community.name,
      render: (r) => <span className="text-secondary">{r.community.name}</span>,
    },
    {
      label: "Phone",
      fnDataIndex: (r) => r.phone ?? "",
      render: (r) => <span className="text-secondary">{r.phone ?? "-"}</span>,
    },
    {
      label: "Registered",
      fnDataIndex: (r) => r.registration.registered,
      render: (r) =>
        r.deleted_at ? (
          <DeletedChip deletedAt={r.deleted_at} />
        ) : (
          <Chip color={r.registration.registered ? "success" : "neutral"} size="sm">
            {r.registration.registered ? "Yes" : "No"}
          </Chip>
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
          <Tooltip id={`detail-${r.id}`} content="Detail">
            <Button
              variant="outlined"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:info" className="w-4 h-4" />}
              aria-label="Detail"
              onClick={() => setDetailPlayerId(r.id)}
            >
              Detail
            </Button>
          </Tooltip>
          {r.deleted_at ? (
            canRestore && (
              <Tooltip id={`restore-${r.id}`} content="Restore">
                <Button
                  variant="outlined"
                  color="primary"
                  size="small"
                  icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
                  aria-label="Restore"
                  onClick={() => setRestorePlayerId(r.id)}
                >
                  Restore
                </Button>
              </Tooltip>
            )
          ) : (
            <>
              <Tooltip id={`edit-${r.id}`} content="Edit">
                <Button
                  variant="text"
                  color="primary"
                  size="small"
                  icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
                  aria-label="Edit"
                  onClick={() => setUpdatePlayerId(r.id)}
                />
              </Tooltip>
              <Tooltip
                id={`register-${r.id}`}
                content={r.registration.registered ? "Unregister" : "Register"}
              >
                <Button
                  variant="text"
                  color={r.registration.registered ? "danger" : "primary"}
                  size="small"
                  icon={
                    r.registration.registered ? (
                      <Icon icon="lucide:user-minus" className="w-4 h-4" />
                    ) : (
                      <Icon icon="lucide:user-check" className="w-4 h-4" />
                    )
                  }
                  aria-label={r.registration.registered ? "Unregister" : "Register"}
                  onClick={() =>
                    r.registration.registered
                      ? setUnregisterPlayerId(r.id)
                      : setRegisterPlayerId(r.id)
                  }
                />
              </Tooltip>
              <Tooltip id={`qr-${r.id}`} content="Registration QR">
                <Button
                  variant="text"
                  color="primary"
                  size="small"
                  icon={<Icon icon="lucide:qr-code" className="w-4 h-4" />}
                  aria-label="Registration QR"
                  onClick={() => setQrPlayer({ id: r.id, name: r.name })}
                />
              </Tooltip>
              <Tooltip id={`delete-${r.id}`} content="Delete">
                <Button
                  variant="text"
                  color="danger"
                  size="small"
                  icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                  aria-label="Delete"
                  onClick={() => setDeletePlayerId(r.id)}
                />
              </Tooltip>
            </>
          )}
        </div>
      ),
    },
  ];

  const openFromMenu = (open: () => void) => {
    setMenuPlayerId(null);
    open();
  };

  const cardLayout: TableCardLayout<PlayerDataSource> = {
    below: "lg",
    title: (r) => <span className="capitalize">{r.name}</span>,
    status: (r) =>
      r.deleted_at ? (
        <DeletedChip deletedAt={r.deleted_at} />
      ) : (
        <Chip color={r.registration.registered ? "success" : "neutral"} size="sm">
          {r.registration.registered ? "Registered" : "Not registered"}
        </Chip>
      ),
    facts: [
      { label: "Community", render: (r) => r.community.name },
      { label: "Phone", render: (r) => r.phone ?? "-" },
    ],
    primaryAction: (r) =>
      r.deleted_at ? (
        canRestore ? (
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
            onClick={() => setRestorePlayerId(r.id)}
          >
            Restore
          </Button>
        ) : null
      ) : (
        <div className="flex flex-wrap gap-2 [&>*]:flex-auto">
          <Button
            variant="outlined"
            color={r.registration.registered ? "danger" : "primary"}
            icon={
              <Icon
                icon={r.registration.registered ? "lucide:user-minus" : "lucide:user-check"}
                className="w-4 h-4"
              />
            }
            onClick={() =>
              r.registration.registered ? setUnregisterPlayerId(r.id) : setRegisterPlayerId(r.id)
            }
          >
            {r.registration.registered ? "Unregister" : "Register"}
          </Button>
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:qr-code" className="w-4 h-4" />}
            onClick={() => setQrPlayer({ id: r.id, name: r.name })}
          >
            QR code
          </Button>
        </div>
      ),
    menu: (r) => (
      <Popover
        id={`player-menu-${r.id}`}
        position="bottom-left"
        isOpen={menuPlayerId === r.id}
        onOpenChange={(open) =>
          setMenuPlayerId((current) => (open ? r.id : current === r.id ? null : current))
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
            onClick={() => openFromMenu(() => setDetailPlayerId(r.id))}
          >
            Detail
          </Button>
          {r.deleted_at ? null : (
            <>
              <Button
                variant="text"
                color="primary"
                onClick={() => openFromMenu(() => setUpdatePlayerId(r.id))}
              >
                Edit
              </Button>
              <Button
                variant="text"
                color="danger"
                onClick={() => openFromMenu(() => setDeletePlayerId(r.id))}
              >
                Delete
              </Button>
            </>
          )}
        </div>
      </Popover>
    ),
  };

  return (
    <>
      <CreatePlayer
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        tournamentId={tournamentId}
      />
      <UpdatePlayer
        isOpen={!!updatePlayerId}
        onClose={() => setUpdatePlayerId(null)}
        id={updatePlayerId ?? ""}
        tournamentId={tournamentId}
      />
      <DeletePlayer
        isOpen={!!deletePlayerId}
        onClose={() => setDeletePlayerId(null)}
        id={deletePlayerId ?? ""}
        tournamentId={tournamentId}
      />
      <RestorePlayer
        isOpen={!!restorePlayerId}
        onClose={() => setRestorePlayerId(null)}
        id={restorePlayerId ?? ""}
        tournamentId={tournamentId}
      />
      <DetailPlayer
        isOpen={!!detailPlayerId}
        onClose={() => setDetailPlayerId(null)}
        id={detailPlayerId ?? ""}
        tournamentId={tournamentId}
      />
      <RegisterPlayer
        isOpen={!!registerPlayerId}
        onClose={() => setRegisterPlayerId(null)}
        id={registerPlayerId ?? ""}
        tournamentId={tournamentId}
      />
      <UnregisterPlayer
        isOpen={!!unregisterPlayerId}
        onClose={() => setUnregisterPlayerId(null)}
        id={unregisterPlayerId ?? ""}
        tournamentId={tournamentId}
      />
      <PlayerQRModal
        isOpen={!!qrPlayer}
        onClose={() => setQrPlayer(null)}
        playerId={qrPlayer?.id ?? ""}
        playerName={qrPlayer?.name ?? ""}
      />

      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Players</h1>
            <p className="text-secondary mt-2">Manage players for the active tournament.</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
          >
            New Player
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-4 max-w-2xl">
        <div className="flex-1">
          <Input
            name="search"
            type="text"
            placeholder="Search players..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            prefixIcon={<Icon icon="lucide:search" className="w-4 h-4" />}
          />
        </div>
        <div className="w-full sm:w-64">
          <Select
            name="community"
            placeholder="Filter by community"
            value={communityId}
            options={communityOptions}
            onChange={(value) => {
              setCommunityId(value || undefined);
              setPage(1);
            }}
            prefixIcon={<Icon icon="lucide:users" className="w-4 h-4" />}
            isSearchable
            onSearch={setCommunitySearch}
            isLoading={isCommunitiesLoading}
            onLoadMore={loadMoreCommunities}
            hasMore={hasMoreCommunities}
            isLoadingMore={isCommunitiesLoadingMore}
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
        tableId="players"
        columns={playerColumns}
        cardLayout={cardLayout}
        dataSource={players}
        isLoading={isLoading}
        emptyText={
          needsCommunity
            ? "No players yet. Players belong to a community, so add a community first."
            : canCreatePlayer
              ? "No players yet. Add your first player."
              : isFirstRun
                ? "No players yet."
                : "No players found."
        }
        emptyAction={
          needsCommunity ? (
            <Link to="/communities" className="btn btn-primary">
              Add a community
            </Link>
          ) : (
            canCreatePlayer && <Button onClick={() => setIsCreateOpen(true)}>New Player</Button>
          )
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
