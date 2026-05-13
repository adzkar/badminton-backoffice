import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "@tanstack/react-router";
import { useGetPlayers } from "@/services/players";
import { useGetCommunities } from "@/services/communities";
import { storage, StorageKey } from "@/utils/storage";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import { Button } from "@/components/button/Button";
import { Tabs } from "@/components/tabs/Tabs";
import type { TableColumn } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import type { InitRecordType } from "@/components/table/type";
import type { Player } from "@/types/players";
import type { Community } from "@/types/communities";

type PlayerDataSource = InitRecordType & Player;
type CommunityDataSource = InitRecordType & Community;

type BillingTab = "players" | "communities";

const TABS = [
  { key: "players" as BillingTab, label: "Players" },
  { key: "communities" as BillingTab, label: "Communities" },
];

export function BillingPage() {
  const tournamentId = storage.get(StorageKey.ActiveTournamentId) ?? "";
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<BillingTab>("players");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);

  const debouncedSearch = useDebounce(search);

  const { data: playersData, isLoading: isLoadingPlayers } = useGetPlayers(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
  });

  const { data: communitiesData, isLoading: isLoadingCommunities } = useGetCommunities(
    tournamentId,
    {
      page,
      page_size: pageSize,
      search: debouncedSearch || undefined,
    },
  );

  const players: PlayerDataSource[] = useMemo(
    () => dataSourceFormatter(playersData?.data.items ?? [], (item) => item.id),
    [playersData],
  );

  const communities: CommunityDataSource[] = useMemo(
    () => dataSourceFormatter(communitiesData?.data.items ?? [], (item) => item.id),
    [communitiesData],
  );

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
      render: (r) => <span className="text-secondary">{r.phone ?? "—"}</span>,
    },
    {
      label: "",
      fnDataIndex: (r) => r.id,
      render: (r) => (
        <div className="flex items-center justify-end">
          <Button
            variant="outlined"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:receipt" className="w-4 h-4" />}
            onClick={() =>
              navigate({
                to: "/billing/players/$playerId",
                params: { playerId: r.id },
              })
            }
          >
            View Billing
          </Button>
        </div>
      ),
    },
  ];

  const communityColumns: TableColumn<CommunityDataSource>[] = [
    {
      label: "Name",
      fnDataIndex: (r) => r.name,
    },
    {
      label: "",
      fnDataIndex: (r) => r.id,
      render: (r) => (
        <div className="flex items-center justify-end">
          <Button
            variant="outlined"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:receipt" className="w-4 h-4" />}
            onClick={() =>
              navigate({
                to: "/billing/communities/$communityId",
                params: { communityId: r.id },
              })
            }
          >
            View Billing
          </Button>
        </div>
      ),
    },
  ];

  const isLoading = activeTab === "players" ? isLoadingPlayers : isLoadingCommunities;
  const total =
    activeTab === "players" ? (playersData?.data.total ?? 0) : (communitiesData?.data.total ?? 0);

  const handleTabChange = (key: string) => {
    setActiveTab(key as BillingTab);
    setSearch("");
    setPage(1);
  };

  return (
    <>
      <div className="mb-8 animate-shuttle-up">
        <h1 className="font-display text-4xl">Billing</h1>
        <p className="text-secondary mt-2">
          View outstanding payments and receipts by player or community.
        </p>
      </div>

      <Tabs tabs={TABS} activeKey={activeTab} onChange={handleTabChange} className="mb-6" />

      <div className="mb-4 max-w-sm">
        <Input
          name="search"
          type="text"
          placeholder={activeTab === "players" ? "Search players..." : "Search communities..."}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          prefixIcon={<Icon icon="lucide:search" className="w-4 h-4" />}
        />
      </div>

      {activeTab === "players" && (
        <Table
          tableId="billing-players"
          columns={playerColumns}
          dataSource={players}
          isLoading={isLoading}
          emptyText={tournamentId ? "No players found." : "No active tournament selected."}
          pagination={{
            total,
            currentPage: page,
            onChangeCurrentPage: (p) => setPage(p),
            pageSize,
            onChangePageSize: (s) => {
              setPageSize(s as PageSizeType);
              setPage(1);
            },
            hideOnOnePage: true,
          }}
        />
      )}

      {activeTab === "communities" && (
        <Table
          tableId="billing-communities"
          columns={communityColumns}
          dataSource={communities}
          isLoading={isLoading}
          emptyText={tournamentId ? "No communities found." : "No active tournament selected."}
          pagination={{
            total,
            currentPage: page,
            onChangeCurrentPage: (p) => setPage(p),
            pageSize,
            onChangePageSize: (s) => {
              setPageSize(s as PageSizeType);
              setPage(1);
            },
            hideOnOnePage: true,
          }}
        />
      )}
    </>
  );
}
