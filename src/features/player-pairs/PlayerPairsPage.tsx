import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useGetPlayerPairs } from "@/services/player-pairs";
import { useGetCommunities } from "@/services/communities";
import { storage, StorageKey } from "@/utils/storage";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { Select } from "@/components/input/Select";
import { Table } from "@/components/table/Table";
import type { TableColumn } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import { formatDate } from "@/utils/date";
import { Chip } from "@/components/chip/Chip";
import type { SelectOption } from "@/components/input/types";
import type { PlayerPairDataSource } from "./type";
import { PAIR_STATUS_CONFIG } from "./type";
import { CreatePlayerPair } from "./CreatePlayerPair";
import { UpdatePlayerPair } from "./UpdatePlayerPair";
import { DeletePlayerPair } from "./DeletePlayerPair";
import { DetailPlayerPair } from "./DetailPlayerPair";

/**
 * Player pair (doubles team) list with create, update, delete and detail dialogs.
 *
 * Route: `/player-pairs` (see `docs/map/routes.md`).
 * Services: `player-pairs`, `communities`.
 */
export function PlayerPairsPage() {
  const tournamentId = storage.get(StorageKey.ActiveTournamentId) ?? "";

  const [search, setSearch] = useState("");
  const [communityId, setCommunityId] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updatePairId, setUpdatePairId] = useState<string | null>(null);
  const [detailPairId, setDetailPairId] = useState<string | null>(null);
  const [deletePairId, setDeletePairId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search);

  const { data: communitiesData } = useGetCommunities(tournamentId, {
    page: 1,
    page_size: 1000,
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

  const { data, isLoading } = useGetPlayerPairs(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
    community_id: communityId || undefined,
  });

  const pairs: PlayerPairDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;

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
      fnDataIndex: (r) => r.status,
      render: (r) => (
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
        </div>
      ),
    },
  ];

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
      <div className="mb-4 flex flex-col sm:flex-row gap-4 max-w-2xl">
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
      </div>

      {/* Table */}
      <Table
        tableId="player-pairs"
        columns={pairColumns}
        dataSource={pairs}
        isLoading={isLoading}
        emptyText="No player pairs found."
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
