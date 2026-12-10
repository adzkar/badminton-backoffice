import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import {
  useGetSecondPlaceRankings,
  useGenerateSecondPlaceRankings,
} from "@/services/second-place-rankings";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/second-place-rankings";
import { storage, StorageKey } from "@/utils/storage";
import { Button } from "@/components/button/Button";
import { Table } from "@/components/table/Table";
import type { TableColumn } from "@/components/table/type";
import { Chip } from "@/components/chip/Chip";
import { dataSourceFormatter } from "@/utils/table";
import { formatDate } from "@/utils/date";
import { useAlert } from "@/hooks/useAlert";
import type { SecondPlaceRankingDataSource } from "./type";

/**
 * Generate and view the ranking of second-placed teams across groups.
 *
 * Route: `/second-place-rankings` (see `docs/map/routes.md`).
 * Services: `second-place-rankings`.
 */
export function SecondPlaceRankingsPage() {
  const tournamentId = storage.get(StorageKey.ActiveTournamentId) ?? "";
  const alert = useAlert();
  const queryClient = useQueryClient();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const { data, isLoading } = useGetSecondPlaceRankings(tournamentId);
  const { mutate: generate, isPending: isGenerating } =
    useGenerateSecondPlaceRankings(tournamentId);

  const rankings: SecondPlaceRankingDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data.items ?? [], (item) => item.id);
  }, [data]);

  const advancementConfig: Record<
    string,
    { color: "success" | "warning" | "neutral"; label: string }
  > = {
    advanced: { color: "success", label: "Advanced" },
    eliminated: { color: "neutral", label: "Eliminated" },
    pending: { color: "warning", label: "Pending" },
  };

  const columns: TableColumn<SecondPlaceRankingDataSource>[] = [
    {
      label: "Rank",
      fnDataIndex: (r) => r.rank,
      render: (r) => <span className="font-bold tabular-nums">{r.rank}</span>,
    },
    {
      label: "Pair ID",
      fnDataIndex: (r) => r.pair_id,
      render: (r) => (
        <span className="font-mono text-xs text-secondary">{r.pair_id.slice(0, 8)}…</span>
      ),
    },
    {
      label: "Group ID",
      fnDataIndex: (r) => r.group_id,
      render: (r) => (
        <span className="font-mono text-xs text-secondary">{r.group_id.slice(0, 8)}…</span>
      ),
    },
    {
      label: "Advancement",
      fnDataIndex: (r) => r.advancement ?? "pending",
      render: (r) => {
        const key = (r.advancement ?? "pending").toLowerCase();
        const config = advancementConfig[key] ?? {
          color: "neutral" as const,
          label: r.advancement ?? "—",
        };
        return (
          <Chip color={config.color} size="sm">
            {config.label}
          </Chip>
        );
      },
    },
    {
      label: "Updated At",
      fnDataIndex: (r) => r.updated_at,
      render: (r) => <span className="text-secondary">{formatDate(r.updated_at)}</span>,
    },
  ];

  const handleGenerate = () => {
    generate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: queryKeys.getSecondPlaceRankings(tournamentId),
        });
        setIsConfirmOpen(false);
        alert({
          severity: "success",
          message: "Second place rankings generated successfully.",
        });
      },
      onError: () => {
        setIsConfirmOpen(false);
        alert({
          severity: "error",
          message: "Failed to generate second place rankings.",
        });
      },
    });
  };

  return (
    <>
      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">2nd Place Rankings</h1>
            <p className="text-secondary mt-2">
              Rankings for all second-place finishers across groups in the active tournament.
            </p>
          </div>
          {!isConfirmOpen ? (
            <Button
              variant="filled"
              color="primary"
              icon={<Icon icon="lucide:zap" className="w-4 h-4" />}
              onClick={() => setIsConfirmOpen(true)}
            >
              Generate Rankings
            </Button>
          ) : (
            <div className="flex items-center gap-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-[var(--radius-md)] px-4 py-2">
              <span className="text-sm text-[var(--color-text-secondary)]">
                This will overwrite existing rankings. Continue?
              </span>
              <Button
                variant="filled"
                color="danger"
                size="small"
                isLoading={isGenerating}
                onClick={handleGenerate}
              >
                Confirm
              </Button>
              <Button
                variant="text"
                color="primary"
                size="small"
                onClick={() => setIsConfirmOpen(false)}
                disabled={isGenerating}
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <Table
        tableId="second-place-rankings"
        columns={columns}
        dataSource={rankings}
        isLoading={isLoading}
        emptyText="No second place rankings found. Click 'Generate Rankings' to compute them."
        pagination={{
          total: rankings.length,
          currentPage: 1,
          onChangeCurrentPage: () => {},
          pageSize: 100,
          onChangePageSize: () => {},
          hideOnOnePage: true,
        }}
      />
    </>
  );
}
