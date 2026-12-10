import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { Link } from "@tanstack/react-router";
import { useGetRounds } from "@/services/rounds";
import { useGetPhase } from "@/services/phases";
import { storage, StorageKey } from "@/utils/storage";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import type { TableColumn } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import type { RoundDataSource } from "./type";
import { CreateRound } from "./CreateRound";
import { UpdateRound } from "./UpdateRound";
import { DeleteRound } from "./DeleteRound";
import { DetailRound } from "./DetailRound";

interface RoundsPageProps {
  phaseId: string;
}

/**
 * Rounds of one phase (`phaseId` from the URL).
 *
 * Route: `/rounds/$phaseId` (see `docs/map/routes.md`).
 * Services: `rounds`, `phases`.
 */
export function RoundsPage({ phaseId }: RoundsPageProps) {
  const tournamentId = storage.get(StorageKey.ActiveTournamentId) ?? "";
  const { data: phaseData } = useGetPhase(tournamentId, phaseId);
  const phaseName = phaseData?.data.name;
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updateRoundId, setUpdateRoundId] = useState<string | null>(null);
  const [detailRoundId, setDetailRoundId] = useState<string | null>(null);
  const [deleteRoundId, setDeleteRoundId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useGetRounds(phaseId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
  });

  const rounds: RoundDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;

  const roundColumns: TableColumn<RoundDataSource>[] = [
    {
      label: "Name",
      fnDataIndex: (r) => r.name,
    },
    {
      label: "Sequence",
      fnDataIndex: (r) => r.sequence,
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
            onClick={() => setDetailRoundId(r.id)}
          >
            Detail
          </Button>
          <Button
            variant="text"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
            aria-label="Edit"
            onClick={() => setUpdateRoundId(r.id)}
          />
          <Button
            variant="text"
            color="danger"
            size="small"
            icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
            aria-label="Delete"
            onClick={() => setDeleteRoundId(r.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <CreateRound isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} phaseId={phaseId} />
      <UpdateRound
        isOpen={!!updateRoundId}
        onClose={() => setUpdateRoundId(null)}
        id={updateRoundId ?? ""}
        phaseId={phaseId}
      />
      <DeleteRound
        isOpen={!!deleteRoundId}
        onClose={() => setDeleteRoundId(null)}
        id={deleteRoundId ?? ""}
        phaseId={phaseId}
      />
      <DetailRound
        isOpen={!!detailRoundId}
        onClose={() => setDetailRoundId(null)}
        id={detailRoundId ?? ""}
        phaseId={phaseId}
      />

      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <Link
          to="/phases"
          className="inline-flex items-center gap-1 text-sm text-secondary hover:text-[var(--color-text-primary)] mb-4 transition-colors"
        >
          <Icon icon="lucide:arrow-left" className="w-4 h-4" />
          Back to Phases
        </Link>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Rounds</h1>
            <p className="text-secondary mt-2">Manage rounds for phase: {phaseName ?? phaseId}</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
            disabled={!phaseId}
          >
            New Round
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 max-w-sm">
        <Input
          name="search"
          type="text"
          placeholder="Search rounds..."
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
        tableId="rounds"
        columns={roundColumns}
        dataSource={rounds}
        isLoading={isLoading}
        emptyText={phaseId ? "No rounds found." : "No phase selected."}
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
