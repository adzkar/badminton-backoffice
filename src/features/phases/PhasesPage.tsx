import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "@tanstack/react-router";
import { useGetPhases } from "@/services/phases";
import { storage, StorageKey } from "@/utils/storage";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import { Chip } from "@/components/chip/Chip";
import type { TableColumn } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import type { PhaseDataSource } from "./type";
import { PHASE_TYPE_CONFIG } from "./type";
import { CreatePhase } from "./CreatePhase";
import { UpdatePhase } from "./UpdatePhase";
import { DeletePhase } from "./DeletePhase";
import { DetailPhase } from "./DetailPhase";

/**
 * Phase list with create, update, delete and detail dialogs; links to each phase's rounds.
 *
 * Route: `/phases` (see `docs/map/routes.md`).
 * Services: `phases`.
 */
export function PhasesPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updatePhaseId, setUpdatePhaseId] = useState<string | null>(null);
  const [detailPhaseId, setDetailPhaseId] = useState<string | null>(null);
  const [deletePhaseId, setDeletePhaseId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search);

  const tournamentId = storage.get(StorageKey.ActiveTournamentId) ?? "";

  const { data, isLoading } = useGetPhases(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
  });

  const phases: PhaseDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;

  const phaseColumns: TableColumn<PhaseDataSource>[] = [
    {
      label: "Name",
      fnDataIndex: (r) => r.name,
    },
    {
      label: "Type",
      fnDataIndex: (r) => r.phase_type,
      render: (r) => {
        const cfg = PHASE_TYPE_CONFIG[r.phase_type] ?? {
          label: r.phase_type,
          color: "neutral" as const,
        };
        return <Chip color={cfg.color}>{cfg.label}</Chip>;
      },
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
            icon={<Icon icon="lucide:list" className="w-4 h-4" />}
            aria-label="Rounds"
            onClick={() => navigate({ to: "/rounds/$phaseId", params: { phaseId: r.id } })}
          >
            Rounds
          </Button>
          <Button
            variant="outlined"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:info" className="w-4 h-4" />}
            aria-label="Detail"
            onClick={() => setDetailPhaseId(r.id)}
          >
            Detail
          </Button>
          <Button
            variant="text"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
            aria-label="Edit"
            onClick={() => setUpdatePhaseId(r.id)}
          />
          <Button
            variant="text"
            color="danger"
            size="small"
            icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
            aria-label="Delete"
            onClick={() => setDeletePhaseId(r.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <CreatePhase
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        tournamentId={tournamentId}
      />
      <UpdatePhase
        isOpen={!!updatePhaseId}
        onClose={() => setUpdatePhaseId(null)}
        id={updatePhaseId ?? ""}
        tournamentId={tournamentId}
      />
      <DeletePhase
        isOpen={!!deletePhaseId}
        onClose={() => setDeletePhaseId(null)}
        id={deletePhaseId ?? ""}
        tournamentId={tournamentId}
      />
      <DetailPhase
        isOpen={!!detailPhaseId}
        onClose={() => setDetailPhaseId(null)}
        id={detailPhaseId ?? ""}
        tournamentId={tournamentId}
      />

      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Phases</h1>
            <p className="text-secondary mt-2">Manage phases for the active tournament.</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
            disabled={!tournamentId}
          >
            New Phase
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 max-w-sm">
        <Input
          name="search"
          type="text"
          placeholder="Search phases..."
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
        tableId="phases"
        columns={phaseColumns}
        dataSource={phases}
        isLoading={isLoading}
        emptyText={tournamentId ? "No phases found." : "No active tournament selected."}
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
