import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Icon } from "@iconify/react";
import { useGetTournaments } from "@/services/tournaments";
import { storage, StorageKey } from "@/utils/storage";
import { TOURNAMENT_CHANGE_EVENT } from "@/constants/tournament";
import { Button } from "@/components/button/Button";
import { Chip } from "@/components/chip/Chip";
import { Input } from "@/components/input/Input";
import { Table } from "@/components/table/Table";
import type { TableColumn } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import type { Tournament } from "@/types/tournaments";
import { useDebounce } from "@/hooks/useDebounce";
import { dataSourceFormatter } from "@/utils/table";
import { STATUS_CONFIG, TournamentDataSource } from "./type";
import { formatDate } from "@/utils/date";
import { formatCurrency } from "@/utils/string";
import { CreateTournament } from "./CreateTournament";
import { UpdateTournament } from "./UpdateTournament";
import { DeleteTournament } from "./DeleteTournament";
import { DetailTournament } from "./DetailTournament";

/**
 * Tournament list with create, update, delete and detail dialogs.
 *
 * Route: `/tournaments` (see `docs/map/routes.md`).
 * Services: `tournaments`.
 */
export function TournamentsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updateTournamentId, setUpdateTournamentId] = useState<string | null>(null);
  const [detailTournamentId, setDetailTournamentId] = useState<string | null>(null);
  const [deleteTournamentId, setDeleteTournamentId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useGetTournaments({
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
  });

  const tournaments: TournamentDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);
  const total = data?.data.total ?? 0;

  function handleEnter(tournament: Tournament) {
    storage.set(StorageKey.ActiveTournamentId, tournament.id);
    storage.set(StorageKey.ActiveTournamentName, tournament.name);
    window.dispatchEvent(
      new CustomEvent(TOURNAMENT_CHANGE_EVENT, {
        detail: { tournamentId: tournament.id },
      }),
    );
    navigate({ to: "/" });
  }

  const tournamentColumns: TableColumn<TournamentDataSource>[] = [
    {
      label: "Name",
      fnDataIndex: (r) => r.name,
    },
    {
      label: "Status",
      fnDataIndex: (r) => r.status,
      render: (r) => {
        const cfg = STATUS_CONFIG[r.status];
        return <Chip color={cfg.color}>{cfg.label}</Chip>;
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
            variant="outlined"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:info" className="w-4 h-4" />}
            aria-label="Detail"
            onClick={() => setDetailTournamentId(r.id)}
          >
            Detail
          </Button>
          <Button
            variant="text"
            color="primary"
            size="small"
            icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
            aria-label="Edit"
            onClick={() => setUpdateTournamentId(r.id)}
          />
          <Button
            variant="text"
            color="danger"
            size="small"
            icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
            aria-label="Delete"
            onClick={() => setDeleteTournamentId(r.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <CreateTournament isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
      <UpdateTournament
        isOpen={!!updateTournamentId}
        onClose={() => setUpdateTournamentId(null)}
        id={updateTournamentId ?? ""}
      />
      <DeleteTournament
        isOpen={!!deleteTournamentId}
        onClose={() => setDeleteTournamentId(null)}
        id={deleteTournamentId ?? ""}
      />
      <DetailTournament
        isOpen={!!detailTournamentId}
        onClose={() => setDetailTournamentId(null)}
        id={detailTournamentId ?? ""}
      />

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
            onClick={() => setIsCreateOpen(true)}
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
