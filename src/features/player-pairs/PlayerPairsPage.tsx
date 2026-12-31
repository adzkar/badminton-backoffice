import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { Select } from "@/components/input/Select";
import { Table } from "@/components/table/Table";
import { ShowDeletedToggle } from "@/components/showDeletedToggle/ShowDeletedToggle";
import { DeletedChip } from "@/components/showDeletedToggle/DeletedChip";
import type { TableColumn, TableCardLayout } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useGetProfile } from "@/services/auth";
import { useGetPlayers } from "@/services/players";
import { useGetPlayerPairs } from "@/services/player-pairs";
import { useGetCommunities } from "@/services/communities";
import { ROLES } from "@/constants/auth";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import { formatDate } from "@/utils/date";
import { Chip } from "@/components/chip/Chip";
import { Popover } from "@/components/popover/Popover";
import type { SelectOption } from "@/components/input/types";
import type { PlayerPairDataSource } from "./type";
import { PAIR_STATUS_CONFIG } from "./type";
import { CreatePlayerPair } from "./CreatePlayerPair";
import { UpdatePlayerPair } from "./UpdatePlayerPair";
import { DeletePlayerPair } from "./DeletePlayerPair";
import { DetailPlayerPair } from "./DetailPlayerPair";
import { RestorePlayerPair } from "./RestorePlayerPair";

/**
 * Player pair (doubles team) list with create, update, delete and detail dialogs. When an
 * unfiltered load succeeds with no rows, the empty state points to Players until at least two
 * players exist and otherwise offers New Pair; it stays neutral while the player count is unknown.
 *
 * Admins and superadmins can toggle "Show deleted" (off by default, changes `include_deleted` and the
 * query key) and restore a soft-deleted pair. Deleted rows show a `DeletedChip` and keep only Detail
 * and Restore. Other roles never see deleted rows or Restore.
 *
 * Below `lg` rows render as cards (Table `cardLayout`): both players with their communities, the status
 * chip and a Detail button. Edit and Delete sit in the card menu; deleted cards have no menu and show
 * Restore next to Detail.
 *
 * Route: `/player-pairs` (see `docs/map/routes.md`).
 * Services: `player-pairs`, `players`, `communities`, `auth`.
 */
export function PlayerPairsPage() {
  const tournamentId = useActiveTournament();

  const [search, setSearch] = useState("");
  const [communityId, setCommunityId] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updatePairId, setUpdatePairId] = useState<string | null>(null);
  const [detailPairId, setDetailPairId] = useState<string | null>(null);
  const [deletePairId, setDeletePairId] = useState<string | null>(null);
  const [restorePairId, setRestorePairId] = useState<string | null>(null);
  const [menuPairId, setMenuPairId] = useState<string | null>(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const { data: profileData } = useGetProfile();
  const roles = profileData?.data?.roles ?? [];
  const canRestore = roles.includes(ROLES.SUPERADMIN) || roles.includes(ROLES.ADMIN);
  const showDeleted = canRestore && includeDeleted;

  const debouncedSearch = useDebounce(search);

  const { data: communitiesData } = useGetCommunities(tournamentId, {
    all: true,
  });

  const communityOptions: SelectOption<string>[] = useMemo(() => {
    return [
      { value: "", label: "All Communities" },
      ...(communitiesData?.data.items.map((community) => ({
        value: community.id,
        label: community.name,
      })) ?? []),
    ];
  }, [communitiesData]);

  const { data, isLoading, isError } = useGetPlayerPairs(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
    community_id: communityId || undefined,
    include_deleted: showDeleted || undefined,
  });

  const pairs: PlayerPairDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;
  const { data: playerCount } = useGetPlayers(canRestore ? tournamentId : "", {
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
  const playerTotal = playerCount?.data.total;
  const needsPlayers = isFirstRun && playerTotal !== undefined && playerTotal < 2;
  const canCreatePair = isFirstRun && playerTotal !== undefined && playerTotal >= 2;

  const pairColumns: TableColumn<PlayerPairDataSource>[] = [
    {
      label: "Player 1",
      fnDataIndex: (r) => r.player1.name,
      render: (r) => (
        <div>
          <div>{r.player1.name}</div>
          <div className="text-secondary text-xs">{r.player1.community.name}</div>
        </div>
      ),
    },
    {
      label: "Player 2",
      fnDataIndex: (r) => r.player2.name,
      render: (r) => (
        <div>
          <div>{r.player2.name}</div>
          <div className="text-secondary text-xs">{r.player2.community.name}</div>
        </div>
      ),
    },
    {
      label: "Status",
      fnDataIndex: (r) => (r.deleted_at ? "deleted" : r.status),
      render: (r) =>
        r.deleted_at ? (
          <DeletedChip deletedAt={r.deleted_at} />
        ) : (
          <Chip color={PAIR_STATUS_CONFIG[r.status].color} size="sm">
            {PAIR_STATUS_CONFIG[r.status].label}
          </Chip>
        ),
    },
    {
      label: "Notes",
      fnDataIndex: (r) => r.notes ?? "",
      render: (r) => <span className="text-secondary">{r.notes ?? "-"}</span>,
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
            onClick={() => setDetailPairId(r.id)}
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
                onClick={() => setRestorePairId(r.id)}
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
                onClick={() => setUpdatePairId(r.id)}
              />
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                aria-label="Delete"
                onClick={() => setDeletePairId(r.id)}
              />
            </>
          )}
        </div>
      ),
    },
  ];

  const openFromMenu = (open: () => void) => {
    setMenuPairId(null);
    open();
  };

  const cardLayout: TableCardLayout<PlayerPairDataSource> = {
    below: "lg",
    title: (r) => (
      <div className="flex flex-col gap-2 wrap-anywhere">
        {[r.player1, r.player2].map((player) => (
          <div key={player.id}>
            <div>{player.name}</div>
            <div className="text-secondary text-xs font-normal">{player.community.name}</div>
          </div>
        ))}
      </div>
    ),
    status: (r) =>
      r.deleted_at ? (
        <DeletedChip deletedAt={r.deleted_at} />
      ) : (
        <Chip color={PAIR_STATUS_CONFIG[r.status].color} size="sm">
          {PAIR_STATUS_CONFIG[r.status].label}
        </Chip>
      ),
    primaryAction: (r) => (
      <div className="flex flex-wrap gap-2 [&>*]:flex-auto">
        <Button
          variant="outlined"
          color="primary"
          icon={<Icon icon="lucide:info" className="w-4 h-4" />}
          onClick={() => setDetailPairId(r.id)}
        >
          Detail
        </Button>
        {r.deleted_at && canRestore && (
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
            onClick={() => setRestorePairId(r.id)}
          >
            Restore
          </Button>
        )}
      </div>
    ),
    menu: (r) =>
      r.deleted_at ? null : (
        <Popover
          id={`pair-menu-${r.id}`}
          position="bottom-left"
          isOpen={menuPairId === r.id}
          onOpenChange={(open) =>
            setMenuPairId((current) => (open ? r.id : current === r.id ? null : current))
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
              onClick={() => openFromMenu(() => setUpdatePairId(r.id))}
            >
              Edit
            </Button>
            <Button
              variant="text"
              color="danger"
              onClick={() => openFromMenu(() => setDeletePairId(r.id))}
            >
              Delete
            </Button>
          </div>
        </Popover>
      ),
  };

  return (
    <>
      <CreatePlayerPair
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        tournamentId={tournamentId}
      />
      <UpdatePlayerPair
        isOpen={!!updatePairId}
        onClose={() => setUpdatePairId(null)}
        id={updatePairId ?? ""}
        tournamentId={tournamentId}
      />
      <DeletePlayerPair
        isOpen={!!deletePairId}
        onClose={() => setDeletePairId(null)}
        id={deletePairId ?? ""}
        tournamentId={tournamentId}
      />
      <RestorePlayerPair
        isOpen={!!restorePairId}
        onClose={() => setRestorePairId(null)}
        id={restorePairId ?? ""}
        tournamentId={tournamentId}
      />
      <DetailPlayerPair
        isOpen={!!detailPairId}
        onClose={() => setDetailPairId(null)}
        id={detailPairId ?? ""}
        tournamentId={tournamentId}
      />

      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Player Pairs</h1>
            <p className="text-secondary mt-2">Manage player pairs for the active tournament.</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
          >
            New Pair
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-4 max-w-2xl">
        <div className="flex-1">
          <Input
            name="search"
            type="text"
            placeholder="Search player pairs..."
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
            prefixIcon={<Icon icon="lucide:building" className="w-4 h-4" />}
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
        tableId="player-pairs"
        columns={pairColumns}
        cardLayout={cardLayout}
        dataSource={pairs}
        isLoading={isLoading}
        emptyText={
          needsPlayers
            ? "No pairs yet. A pair needs two players, so add players first."
            : canCreatePair
              ? "No pairs yet. Create your first pair."
              : isFirstRun
                ? "No pairs yet."
                : "No player pairs found."
        }
        emptyAction={
          needsPlayers ? (
            <Link to="/players" className="btn btn-primary">
              Add players
            </Link>
          ) : (
            canCreatePair && <Button onClick={() => setIsCreateOpen(true)}>New Pair</Button>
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
