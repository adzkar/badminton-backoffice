import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useGetCourts } from "@/services/courts";
import { storage, StorageKey } from "@/utils/storage";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import type { TableColumn } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import type { CourtDataSource } from "./type";
import { CreateCourt } from "./CreateCourt";
import { UpdateCourt } from "./UpdateCourt";
import { DeleteCourt } from "./DeleteCourt";
import { DetailCourt } from "./DetailCourt";

export function CourtsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updateCourtId, setUpdateCourtId] = useState<string | null>(null);
  const [detailCourtId, setDetailCourtId] = useState<string | null>(null);
  const [deleteCourtId, setDeleteCourtId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search);

  const tournamentId = storage.get(StorageKey.ActiveTournamentId) ?? "";

  const { data, isLoading } = useGetCourts(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
  });

  const courts: CourtDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;

  const courtColumns: TableColumn<CourtDataSource>[] = [
    {
      label: "Name",
      fnDataIndex: (r) => r.name,
    },
    {
      label: "Tournament ID",
      fnDataIndex: (r) => r.tournament_id,
      render: (r) => <span className="text-secondary font-mono text-sm">{r.tournament_id}</span>,
    },
    {
      label: "Status",
      fnDataIndex: (r) => (r.deleted_at ? "deleted" : "active"),
      render: (r) => (
        <span className={r.deleted_at ? "text-error" : "text-success"}>
          {r.deleted_at ? "Deleted" : "Active"}
        </span>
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
            onClick={() => setDetailCourtId(r.id)}
          >
            Detail
          </Button>
          <Button
            variant="text"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
            aria-label="Edit"
            onClick={() => setUpdateCourtId(r.id)}
          />
          <Button
            variant="text"
            color="danger"
            size="small"
            icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
            aria-label="Delete"
            onClick={() => setDeleteCourtId(r.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <CreateCourt
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        tournamentId={tournamentId}
      />
      <UpdateCourt
        isOpen={!!updateCourtId}
        onClose={() => setUpdateCourtId(null)}
        id={updateCourtId ?? ""}
        tournamentId={tournamentId}
      />
      <DeleteCourt
        isOpen={!!deleteCourtId}
        onClose={() => setDeleteCourtId(null)}
        id={deleteCourtId ?? ""}
        tournamentId={tournamentId}
      />
      <DetailCourt
        isOpen={!!detailCourtId}
        onClose={() => setDetailCourtId(null)}
        id={detailCourtId ?? ""}
        tournamentId={tournamentId}
      />

      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Courts</h1>
            <p className="text-secondary mt-2">Manage courts for the active tournament.</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
            disabled={!tournamentId}
          >
            New Court
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 max-w-sm">
        <Input
          name="search"
          type="text"
          placeholder="Search courts..."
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
        tableId="courts"
        columns={courtColumns}
        dataSource={courts}
        isLoading={isLoading}
        emptyText={tournamentId ? "No courts found." : "No active tournament selected."}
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
