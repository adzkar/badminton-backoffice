import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Icon } from "@iconify/react";
import { useGetTournaments } from "@/services/tournaments";
import { storage, StorageKey } from "@/utils/storage";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import type { TableColumn } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import type { Tournament, TournamentStatus } from "@/types/tournaments";
import { useDebounce } from "@/hooks/useDebounce";

const STATUS_CONFIG: Record<TournamentStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "chip chip-neutral" },
  active: { label: "Active", className: "chip chip-success" },
  completed: { label: "Completed", className: "chip chip-primary" },
  cancelled: { label: "Cancelled", className: "chip chip-danger" },
};

function formatDate(value: string | null): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function TournamentsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useGetTournaments({
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
  });

  const tournaments = (data?.data.items ?? []).map((t) => ({
    ...t,
    key: t.id,
  }));
  const total = data?.data.total ?? 0;

  function handleEnter(tournament: Tournament) {
    storage.set(StorageKey.ActiveTournamentId, tournament.id);
    storage.set(StorageKey.ActiveTournamentName, tournament.name);
    navigate({ to: "/" });
  }

  const tournamentColumns: TableColumn<Tournament & { key: string }>[] = [
    {
      label: "Name",
      fnDataIndex: (r) => r.name,
    },
    {
      label: "Status",
      fnDataIndex: (r) => r.status,
      render: (r) => {
        const cfg = STATUS_CONFIG[r.status];
        return <span className={cfg.className}>{cfg.label}</span>;
      },
    },
    {
      label: "Start Date",
      fnDataIndex: (r) => r.started_at ?? "",
      render: (r) => <span className="text-secondary">{formatDate(r.started_at)}</span>,
    },
    {
      label: "End Date",
      fnDataIndex: (r) => r.ended_at ?? "",
      render: (r) => <span className="text-secondary">{formatDate(r.ended_at)}</span>,
    },
    {
      label: "Reg. Fee",
      fnDataIndex: (r) => r.registration_fee,
      render: (r) => <span className="text-secondary">{formatCurrency(r.registration_fee)}</span>,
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
            onClick={() => handleEnter(r)}
            icon={<Icon icon="lucide:log-in" className="w-4 h-4" />}
          >
            Enter
          </Button>
          <Button
            variant="text"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
            aria-label="Edit"
          />
          <Button
            variant="text"
            color="danger"
            size="small"
            icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
            aria-label="Delete"
          />
        </div>
      ),
    },
  ];

  return (
    <>
      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Tournaments</h1>
            <p className="text-secondary mt-2">Manage all tournaments across the system.</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
          >
            New Tournament
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 max-w-sm">
        <Input
          name="search"
          type="text"
          placeholder="Search tournaments..."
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
        tableId="tournaments"
        columns={tournamentColumns}
        dataSource={tournaments}
        isLoading={isLoading}
        emptyText="No tournaments found."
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
