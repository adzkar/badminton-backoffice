import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "@tanstack/react-router";
import { useGetCommunities } from "@/services/communities";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import { Button } from "@/components/button/Button";
import type { TableCardLayout, TableColumn } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import type { InitRecordType } from "@/components/table/type";
import type { Community } from "@/types/communities";

type CommunityDataSource = InitRecordType & Community;

/**
 * List of communities with entry to each community's billing.
 *
 * Below `lg` rows render as cards (Table `cardLayout`): community name and a View Billing button.
 *
 * Route: `/billing/communities/` (see `docs/map/routes.md`).
 * Services: `communities`, `billing`, `matches`.
 */
export function CommunitiesBillingPage() {
  const tournamentId = useActiveTournament();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);

  const debouncedSearch = useDebounce(search);

  const { data: communitiesData, isLoading } = useGetCommunities(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
  });

  const communities: CommunityDataSource[] = useMemo(
    () => dataSourceFormatter(communitiesData?.data.items ?? [], (item) => item.id),
    [communitiesData],
  );

  const total = communitiesData?.data.total ?? 0;

  const viewBilling = (communityId: string) =>
    navigate({ to: "/billing/communities/$communityId", params: { communityId } });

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
            onClick={() => viewBilling(r.id)}
          >
            View Billing
          </Button>
        </div>
      ),
    },
  ];

  const cardLayout: TableCardLayout<CommunityDataSource> = {
    below: "lg",
    title: (r) => <span className="wrap-anywhere">{r.name}</span>,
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
          placeholder="Search communities..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          prefixIcon={<Icon icon="lucide:search" className="w-4 h-4" />}
        />
      </div>

      <Table
        tableId="billing-communities"
        columns={communityColumns}
        cardLayout={cardLayout}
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
    </>
  );
}
