import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useGetCommunities } from "@/services/communities";
import { storage, StorageKey } from "@/utils/storage";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import type { TableColumn } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import { formatDate } from "@/utils/date";
import type { CommunityDataSource } from "./type";
import { CreateCommunity } from "./CreateCommunity";
import { UpdateCommunity } from "./UpdateCommunity";
import { DeleteCommunity } from "./DeleteCommunity";
import { DetailCommunity } from "./DetailCommunity";

/**
 * Community list (search, pagination) with create, update, delete and detail dialogs.
 *
 * Route: `/communities` (see `docs/map/routes.md`).
 * Services: `communities`.
 */
export function CommunitiesPage() {
  const tournamentId = storage.get(StorageKey.ActiveTournamentId) ?? "";

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updateCommunityId, setUpdateCommunityId] = useState<string | null>(null);
  const [detailCommunityId, setDetailCommunityId] = useState<string | null>(null);
  const [deleteCommunityId, setDeleteCommunityId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useGetCommunities(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
  });

  const communities: CommunityDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;

  const communityColumns: TableColumn<CommunityDataSource>[] = [
    {
      label: "Name",
      fnDataIndex: (r) => r.name,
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
        </div>
      ),
    },
  ];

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

      {/* Table */}
      <Table
        tableId="communities"
        columns={communityColumns}
        dataSource={communities}
        isLoading={isLoading}
        emptyText="No communities found."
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
