import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import {
  useGetSecondPlaceRankings,
  useGenerateSecondPlaceRankings,
} from "@/services/second-place-rankings";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/services/second-place-rankings";
import { Button } from "@/components/button/Button";
import { Table } from "@/components/table/Table";
import type { TableCardLayout, TableColumn } from "@/components/table/type";
import { Chip } from "@/components/chip/Chip";
import { dataSourceFormatter } from "@/utils/table";
import { formatDate } from "@/utils/date";
import { useAlert } from "@/hooks/useAlert";
import type { SecondPlaceAdvancement } from "@/types/second-place-rankings";
import type { SecondPlaceRankingDataSource } from "./type";

const ADVANCEMENT_CONFIG: Record<
  SecondPlaceAdvancement,
  { color: "success" | "warning" | "neutral"; label: string }
> = {
  direct_knockout: { color: "success", label: "Direct to knockout" },
  playoff: { color: "warning", label: "Playoff" },
  eliminated: { color: "neutral", label: "Eliminated" },
};

/**
 * Generate and view the ranking of second-placed teams across groups.
 *
 * A null `rank`/`advancement` is a normal state (not generated yet, or reset by a score
 * correction); the page shows "Not ranked" and asks for a regenerate.
 *
 * Below `lg` rows render as cards (Table `cardLayout`): rank and pair, advancement chip, group,
 * community and update time.
 *
 * Route: `/second-place-rankings` (see `docs/map/routes.md`).
 * Services: `second-place-rankings`.
 */
export function SecondPlaceRankingsPage() {
  const tournamentId = useActiveTournament();
  const alert = useAlert();
  const queryClient = useQueryClient();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const { data, isLoading } = useGetSecondPlaceRankings(tournamentId);
  const { mutate: generate, isPending: isGenerating } =
    useGenerateSecondPlaceRankings(tournamentId);

  const rankings: SecondPlaceRankingDataSource[] = useMemo(() => {
    return dataSourceFormatter(data?.data ?? [], (item) => item.id);
  }, [data]);

  const needsRegenerate = rankings.some((r) => r.rank === null || r.advancement === null);

  const columns: TableColumn<SecondPlaceRankingDataSource>[] = [
    {
      label: "Rank",
      fnDataIndex: (r) => r.rank ?? 0,
      render: (r) =>
        r.rank === null ? (
          <span className="text-secondary">Not ranked</span>
        ) : (
          <span className="font-bold tabular-nums">{r.rank}</span>
        ),
    },
    {
      label: "Group",
      fnDataIndex: (r) => r.group_name,
      render: (r) => <span>{r.group_name}</span>,
    },
    {
      label: "Pair",
      fnDataIndex: (r) => `${r.player1.name} / ${r.player2.name}`,
      render: (r) => (
        <div className="flex flex-col">
          <span>
            {r.player1.name} / {r.player2.name}
          </span>
          <span className="text-xs text-secondary">
            {r.player1.community === r.player2.community
              ? r.player1.community
              : `${r.player1.community} / ${r.player2.community}`}
          </span>
        </div>
      ),
    },
    {
      label: "Advancement",
      fnDataIndex: (r) => r.advancement ?? "",
      render: (r) => {
        const config = r.advancement
          ? (ADVANCEMENT_CONFIG[r.advancement] ?? {
              color: "neutral" as const,
              label: r.advancement,
            })
          : null;
        return config ? (
          <Chip color={config.color} size="sm">
            {config.label}
          </Chip>
        ) : (
          <Chip color="neutral" size="sm">
            Not ranked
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

  const cardLayout: TableCardLayout<SecondPlaceRankingDataSource> = {
    below: "lg",
    title: (r) => (
      <span className="wrap-anywhere">
        {r.rank === null ? "Not ranked" : `#${r.rank}`} · {r.player1.name} / {r.player2.name}
      </span>
    ),
    status: (r) => {
      const config = r.advancement
        ? (ADVANCEMENT_CONFIG[r.advancement] ?? { color: "neutral" as const, label: r.advancement })
        : null;
      return (
        <Chip color={config?.color ?? "neutral"} size="sm">
          {config?.label ?? "Not ranked"}
        </Chip>
      );
    },
    facts: [
      { label: "Group", render: (r) => <span className="wrap-anywhere">{r.group_name}</span> },
      {
        label: "Community",
        render: (r) => (
          <span className="wrap-anywhere">
            {r.player1.community === r.player2.community
              ? r.player1.community
              : `${r.player1.community} / ${r.player2.community}`}
          </span>
        ),
      },
      { label: "Updated", render: (r) => formatDate(r.updated_at) },
    ],
  };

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
            <div className="flex flex-wrap items-center gap-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-[var(--radius-md)] px-4 py-2">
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

      {needsRegenerate && (
        <p className="mb-4 text-sm text-secondary">
          Some rankings are not ranked yet. This also happens after a score correction. Generate the
          rankings again to refresh them.
        </p>
      )}

      {/* Table */}
      <Table
        tableId="second-place-rankings"
        columns={columns}
        cardLayout={cardLayout}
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
