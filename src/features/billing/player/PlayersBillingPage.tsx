import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "@tanstack/react-router";
import { useGetPlayers } from "@/services/players";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import { Button } from "@/components/button/Button";
import type { TableColumn, TableCardLayout } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import type { InitRecordType } from "@/components/table/type";
import type { Player } from "@/types/players";

type PlayerDataSource = InitRecordType & Player;

/**
 * List of players with entry to each player's billing.
 *
 * Below `lg` rows render as cards (Table `cardLayout`): player, community and a View Billing button.
 * The phone number is shown in the table only.
 *
 * Route: `/billing/players/` (see `docs/map/routes.md`).
 * Services: `billing`, `matches`, `players`.
 */
export function PlayersBillingPage() {
  const tournamentId = useActiveTournament();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);

  const debouncedSearch = useDebounce(search);

  const { data: playersData, isLoading } = useGetPlayers(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
  });

  const players: PlayerDataSource[] = useMemo(
    () => dataSourceFormatter(playersData?.data.items ?? [], (item) => item.id),
    [playersData],
  );

  const total = playersData?.data.total ?? 0;

  const viewBilling = (playerId: string) =>
    navigate({ to: "/billing/players/$playerId", params: { playerId } });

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
            onClick={() => viewBilling(r.id)}
          >
            View Billing
          </Button>
        </div>
      ),
    },
  ];

  const cardLayout: TableCardLayout<PlayerDataSource> = {
    below: "lg",
    title: (r) => <span className="wrap-anywhere">{r.name}</span>,
    facts: [
      {
        label: "Community",
        render: (r) => <span className="wrap-anywhere">{r.community.name}</span>,
      },
    ],
    primaryAction: (r) => (
      <Button
        variant="outlined"
        color="primary"
        icon={<Icon icon="lucide:receipt" className="w-4 h-4" />}
        onClick={() => viewBilling(r.id)}
      >
        View Billing
      </Button>
    ),
  };

  return (
    <>
      <div className="mb-4 max-w-sm">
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

      <Table
        tableId="billing-players"
        columns={playerColumns}
        cardLayout={cardLayout}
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
    </>
  );
}
