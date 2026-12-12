import { useMemo, useState } from "react";
import { Button } from "@/components/button/Button";
import { Select } from "@/components/input/Select";
import type { SelectOption } from "@/components/input/types";
import { useForm } from "@tanstack/react-form";
import { useDebounce } from "@/hooks/useDebounce";
import { useGetPrizeConfigs } from "@/services/prize";
import { usePlayerPairsInfinite } from "@/services/player-pairs/usePlayerPairsInfinite";
import { withSelectedOption } from "@/features/transactions/utils";
import type { CreatePrizeRankRequest, PrizeRank } from "@/types/prize";
import { formatCurrency } from "@/utils/string";
import { formatPairLabel } from "@/utils/pair";

interface PrizeRankFormProps {
  tournamentId: string;
  /** Row being edited; its rank and pair are seeded as options when not in the loaded lists. */
  prizeRank?: PrizeRank | null;
  onSubmit: (data: CreatePrizeRankRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  /** Next step for a known API error (`getPlacementErrorHint`); the message itself is alerted globally. */
  errorHint?: string | null;
  /** Called when a field changes, so the caller can clear a stale `errorHint`. Not called while submitting. */
  onChange?: () => void;
}

/**
 * Rank + pair fields for a prize placement (create and edit). Money is never sent: the API
 * calculates gross, shuttle deduction and net. Rank options are the live prize configs.
 */
export const PrizeRankForm = (props: PrizeRankFormProps) => {
  const { tournamentId, prizeRank, onSubmit, onCancel, isSubmitting = false } = props;
  const { errorHint, onChange } = props;

  const [pairSearch, setPairSearch] = useState("");
  const debouncedPairSearch = useDebounce(pairSearch, 300);

  const { data: configs, isLoading: isLoadingConfigs } = useGetPrizeConfigs(tournamentId);
  const { playerPairs, isLoading, isLoadingMore, hasMore, loadMore } = usePlayerPairsInfinite({
    tournamentId,
    search: debouncedPairSearch,
    limit: 20,
  });

  const rankOptions: SelectOption<number>[] = useMemo(
    () =>
      withSelectedOption(
        (configs?.data ?? []).map((c) => ({
          value: c.rank,
          label: `Rank ${c.rank} · ${formatCurrency(c.amount)} · max ${c.max_pairs} pair(s)`,
        })),
        prizeRank ? { value: prizeRank.rank, label: `Rank ${prizeRank.rank}` } : null,
      ),
    [configs, prizeRank],
  );

  const pairOptions: SelectOption<string>[] = useMemo(
    () =>
      withSelectedOption(
        playerPairs.map((pair) => ({
          value: pair.id,
          label: formatPairLabel({ player_1: pair.player1, player_2: pair.player2 }),
        })),
        prizeRank
          ? {
              value: prizeRank.pair_id,
              label: formatPairLabel(
                { player_1: prizeRank.player1, player_2: prizeRank.player2 },
                "Unknown",
              ),
            }
          : null,
      ),
    [playerPairs, prizeRank],
  );

  const form = useForm({
    defaultValues: {
      rank: prizeRank?.rank ?? 0,
      pair_id: prizeRank?.pair_id ?? "",
    } satisfies CreatePrizeRankRequest,
    onSubmit: async ({ value }) => onSubmit(value),
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
      className="flex flex-col gap-4"
    >
      <form.Field
        name="rank"
        validators={{ onChange: ({ value }) => (value < 1 ? "Select a rank" : undefined) }}
        children={(field) => (
          <Select<number>
            name={field.name}
            value={field.state.value || undefined}
            options={rankOptions}
            onChange={(value) => {
              field.handleChange(value);
              if (!isSubmitting) onChange?.();
            }}
            label="Rank"
            disabled={isSubmitting}
            placeholder="Select rank"
            direction="row"
            isLoading={isLoadingConfigs}
            error={field.state.meta.errors[0]}
          />
        )}
      />

      <form.Field
        name="pair_id"
        validators={{ onChange: ({ value }) => (!value ? "Select a pair" : undefined) }}
        children={(field) => (
          <Select<string>
            name={field.name}
            value={field.state.value || undefined}
            options={pairOptions}
            onChange={(value) => {
              field.handleChange(value);
              if (!isSubmitting) onChange?.();
            }}
            label="Pair"
            disabled={isSubmitting}
            placeholder="Select pair"
            direction="row"
            error={field.state.meta.errors[0]}
            isSearchable
            onSearch={setPairSearch}
            isLoading={isLoading}
            onLoadMore={loadMore}
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
          />
        )}
      />

      {errorHint && (
        <p className="text-sm text-warning" role="status">
          {errorHint}
        </p>
      )}

      <div className="flex gap-2 justify-end">
        <Button variant="outlined" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isPristine] as const}
          children={([canSubmit, isPristine]) => (
            <Button
              type="submit"
              disabled={!canSubmit || (!prizeRank && isPristine)}
              isLoading={isSubmitting}
            >
              Save
            </Button>
          )}
        />
      </div>
    </form>
  );
};
