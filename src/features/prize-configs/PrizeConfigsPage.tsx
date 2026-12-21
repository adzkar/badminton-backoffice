import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useGetPrizeConfigs } from "@/services/prize";
import { Button } from "@/components/button/Button";
import { Table } from "@/components/table/Table";
import { ShowDeletedToggle } from "@/components/showDeletedToggle/ShowDeletedToggle";
import { DeletedChip } from "@/components/showDeletedToggle/DeletedChip";
import type { TableColumn } from "@/components/table/type";
import { dataSourceFormatter } from "@/utils/table";
import { formatCurrency } from "@/utils/string";
import type { PrizeConfigDataSource } from "./type";
import { CreatePrizeConfig } from "./CreatePrizeConfig";
import { UpdatePrizeConfig } from "./UpdatePrizeConfig";
import { DeletePrizeConfig } from "./DeletePrizeConfig";
import { RestorePrizeConfig } from "./RestorePrizeConfig";
import { useMessages } from "@/i18n/locale";
import { prizeConfigs } from "@/i18n/messages/prizeConfigs";

/**
 * Prize configuration (gross amount and `max_pairs` per rank) for the active tournament.
 *
 * The API returns a plain array ordered by rank (`data.data`), so the table is not paginated.
 * "Show deleted" is off by default (`include_deleted`, part of the query key); deleted rows get a
 * `DeletedChip` and only Restore. `rank` cannot be edited: delete and recreate to move it.
 *
 * Route: `/prize-configs` (admin/superadmin, guarded by `requireRoles`; see `docs/map/routes.md`).
 * Services: `prize`.
 */
export function PrizeConfigsPage() {
  const t = useMessages(prizeConfigs);
  const tournamentId = useActiveTournament();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [updateId, setUpdateId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [restoreId, setRestoreId] = useState<string | null>(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const { data, isLoading } = useGetPrizeConfigs(tournamentId, {
    include_deleted: includeDeleted || undefined,
  });

  const configs: PrizeConfigDataSource[] = useMemo(
    () => dataSourceFormatter(data?.data ?? [], (item) => item.id),
    [data],
  );
  const updateConfig = configs.find((c) => c.id === updateId) ?? null;

  const columns: TableColumn<PrizeConfigDataSource>[] = [
    {
      label: t.columns.rank,
      fnDataIndex: (r) => r.rank,
      render: (r) => (
        <div className="flex items-center gap-2">
          <span>{r.rank}</span>
          <DeletedChip deletedAt={r.deleted_at} />
        </div>
      ),
    },
    {
      label: t.columns.amount,
      fnDataIndex: (r) => r.amount,
      render: (r) => <span className="text-secondary">{formatCurrency(r.amount)}</span>,
    },
    {
      label: t.columns.maxPairs,
      fnDataIndex: (r) => r.max_pairs,
    },
    {
      label: "",
      fnDataIndex: (r) => r.id,
      render: (r) => (
        <div className="flex items-center justify-end gap-2">
          {r.deleted_at ? (
            <Button
              variant="outlined"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
              aria-label={t.restore}
              onClick={() => setRestoreId(r.id)}
            >
              {t.restore}
            </Button>
          ) : (
            <>
              <Button
                variant="text"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
                aria-label={t.edit}
                onClick={() => setUpdateId(r.id)}
              />
              <Button
                variant="text"
                color="danger"
                size="small"
                icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                aria-label={t.delete}
                onClick={() => setDeleteId(r.id)}
              />
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <CreatePrizeConfig
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        tournamentId={tournamentId}
      />
      <UpdatePrizeConfig
        isOpen={!!updateId}
        onClose={() => setUpdateId(null)}
        tournamentId={tournamentId}
        config={updateConfig}
      />
      <DeletePrizeConfig
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        id={deleteId ?? ""}
        tournamentId={tournamentId}
      />
      <RestorePrizeConfig
        isOpen={!!restoreId}
        onClose={() => setRestoreId(null)}
        id={restoreId ?? ""}
        tournamentId={tournamentId}
      />

      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">{t.title}</h1>
            <p className="text-secondary mt-2">{t.subtitle}</p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            onClick={() => setIsCreateOpen(true)}
            disabled={!tournamentId}
          >
            {t.newConfig}
          </Button>
        </div>
      </div>

      <div className="mb-4">
        <ShowDeletedToggle checked={includeDeleted} onChange={setIncludeDeleted} />
      </div>

      <Table
        tableId="prize-configs"
        columns={columns}
        dataSource={configs}
        isLoading={isLoading}
        emptyText={tournamentId ? t.empty : t.noTournament}
      />
    </>
  );
}
