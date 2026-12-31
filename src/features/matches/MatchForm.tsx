import { useState } from "react";
import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { InputNumber } from "@/components/input/InputNumber";
import { Select } from "@/components/input/Select";
import type { FormRules } from "@/types/form";
import type { CreateMatchRequest, UpdateMatchRequest } from "@/types/matches";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";
import { useMessages } from "@/i18n/locale";
import { matches } from "@/i18n/messages/matches";
import type { SelectOption } from "@/components/input/types";
import { DateTimePicker } from "@/components/input/DateTimePicker";
import { useDebounce } from "@/hooks/useDebounce";
import { useRoundsInfinite } from "@/services/rounds";
import { useCourtsInfinite } from "@/services/courts";
import { usePlayerPairsInfinite } from "@/services/player-pairs";
import type { PlayerPair } from "@/types/player-pairs";
import type { MatchPair } from "@/types/matches";
import { ShortRestWarning } from "./ShortRestWarning";

interface MatchFormProps {
  initialValues?: Partial<CreateMatchRequest & UpdateMatchRequest>;
  onSubmit?: (data: CreateMatchRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  tournamentId: string;
  phaseId?: string;
}

/** Pair reads name the players `player1`/`player2`; match reads use `player_1`/`player_2`. */
const toMatchPair = (pair: PlayerPair | undefined): MatchPair | null =>
  pair ? { id: pair.id, player_1: pair.player1, player_2: pair.player2, group: null } : null;

/**
 * Create-match form: round, pairs, court, target score, time and shuttles.
 *
 * The chosen pairs are kept in state because a new pair search replaces the loaded pages, and
 * `ShortRestWarning` still needs their players.
 */
export const MatchForm = (props: MatchFormProps) => {
  const {
    initialValues,
    onSubmit,
    onCancel,
    isSubmitting = false,
    tournamentId,
    phaseId = "",
  } = props;

  const [roundSearch, setRoundSearch] = useState("");
  const [courtSearch, setCourtSearch] = useState("");
  const [pairSearch, setPairSearch] = useState("");

  const debouncedRoundSearch = useDebounce(roundSearch, 300);
  const debouncedCourtSearch = useDebounce(courtSearch, 300);
  const debouncedPairSearch = useDebounce(pairSearch, 300);

  const {
    rounds,
    isLoading: isRoundsLoading,
    isLoadingMore: isRoundsLoadingMore,
    hasMore: hasMoreRounds,
    loadMore: loadMoreRounds,
  } = useRoundsInfinite({ phaseId, search: debouncedRoundSearch });

  const {
    courts,
    isLoading: isCourtsLoading,
    isLoadingMore: isCourtsLoadingMore,
    hasMore: hasMoreCourts,
    loadMore: loadMoreCourts,
  } = useCourtsInfinite({ tournamentId, search: debouncedCourtSearch });

  const {
    playerPairs,
    isLoading: isPairsLoading,
    isLoadingMore: isPairsLoadingMore,
    hasMore: hasMorePairs,
    loadMore: loadMorePairs,
  } = usePlayerPairsInfinite({ tournamentId, search: debouncedPairSearch });

  const [pairA, setPairA] = useState<MatchPair | null>(null);
  const [pairB, setPairB] = useState<MatchPair | null>(null);
  const findPair = (id: string) => toMatchPair(playerPairs.find((p) => p.id === id));

  const t = useMessages(matches);

  const form = useForm({
    defaultValues: {
      round_id: initialValues?.round_id ?? "",
      pair_a_id: initialValues?.pair_a_id ?? "",
      pair_b_id: initialValues?.pair_b_id ?? "",
      court_id: initialValues?.court_id ?? "",
      points_to_win: initialValues?.points_to_win ?? 30,
      scheduled_at: initialValues?.scheduled_at ?? "",
      shuttles_used: initialValues?.shuttles_used ?? 0,
    } satisfies CreateMatchRequest,
    onSubmit: async ({ value }) => {
      onSubmit?.(value);
    },
  });

  const roundOptions: SelectOption<string>[] = rounds.map((r) => ({
    value: r.id,
    label: r.name,
  }));

  const courtOptions: SelectOption<string>[] = courts.map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const pairOptions: SelectOption<string>[] = playerPairs.map((p) => {
    const sameCommunity = p.player1.community.id === p.player2.community.id;
    const label = sameCommunity
      ? `${p.player1.name} / ${p.player2.name} (${p.player1.community.name})`
      : `${p.player1.name} (${p.player1.community.name}) / ${p.player2.name} (${p.player2.community.name})`;
    return {
      value: p.id,
      label,
    };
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
        name="round_id"
        validators={{ onChange: (e) => validator(e.value, ["required"]) }}
        children={(field) => (
          <FormValidator
            validationKey={field.state.meta.errors.join(",") as FormRules}
            fieldAPI={field}
          >
            {(errorText) => (
              <Select<string>
                name={field.name}
                value={field.state.value}
                onChange={(value) => field.handleChange(value)}
                options={roundOptions}
                label="Round"
                placeholder="Select round"
                direction="row"
                error={errorText}
                isSearchable
                onSearch={setRoundSearch}
                isLoading={isRoundsLoading}
                onLoadMore={loadMoreRounds}
                hasMore={hasMoreRounds}
                isLoadingMore={isRoundsLoadingMore}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field
        name="pair_a_id"
        children={(field) => (
          <Select<string>
            name={field.name}
            value={field.state.value}
            onChange={(value) => {
              field.handleChange(value);
              setPairA(findPair(value));
            }}
            options={pairOptions}
            label="Pair A"
            placeholder="Select pair A (optional)"
            direction="row"
            isSearchable
            onSearch={setPairSearch}
            isLoading={isPairsLoading}
            onLoadMore={loadMorePairs}
            hasMore={hasMorePairs}
            isLoadingMore={isPairsLoadingMore}
          />
        )}
      />

      <form.Field
        name="pair_b_id"
        children={(field) => (
          <Select<string>
            name={field.name}
            value={field.state.value}
            onChange={(value) => {
              field.handleChange(value);
              setPairB(findPair(value));
            }}
            options={pairOptions}
            label="Pair B"
            placeholder="Select pair B (optional)"
            direction="row"
            isSearchable
            onSearch={setPairSearch}
            isLoading={isPairsLoading}
            onLoadMore={loadMorePairs}
            hasMore={hasMorePairs}
            isLoadingMore={isPairsLoadingMore}
          />
        )}
      />

      <form.Field
        name="court_id"
        children={(field) => (
          <Select<string>
            name={field.name}
            value={field.state.value}
            onChange={(value) => field.handleChange(value)}
            options={courtOptions}
            label="Court"
            placeholder="Select court (optional)"
            direction="row"
            isSearchable
            onSearch={setCourtSearch}
            isLoading={isCourtsLoading}
            onLoadMore={loadMoreCourts}
            hasMore={hasMoreCourts}
            isLoadingMore={isCourtsLoadingMore}
          />
        )}
      />

      <form.Field
        name="points_to_win"
        children={(field) => (
          <InputNumber
            name={field.name}
            value={field.state.value}
            onChange={(value) => field.handleChange(value ?? 21)}
            label={t.targetScore}
            placeholder={t.targetScore}
            direction="row"
            message={t.targetScoreHelp}
            inputAttributes={{ "aria-describedby": `${field.name}-message` }}
          />
        )}
      />

      <form.Field
        name="scheduled_at"
        children={(field) => (
          <DateTimePicker
            name={field.name}
            value={field.state.value ? new Date(field.state.value) : null}
            onChange={(value) => field.handleChange(value ? value.toISOString() : "")}
            label="Scheduled At"
            placeholder="Select date"
            direction="row"
          />
        )}
      />

      <form.Subscribe
        selector={(state) => state.values.scheduled_at}
        children={(scheduledAt) => (
          <ShortRestWarning
            tournamentId={tournamentId}
            match={{
              id: "",
              pair_a: pairA,
              pair_b: pairB,
              scheduled_at: scheduledAt || null,
              started_at: null,
              completed_at: null,
              status: "pending",
            }}
          />
        )}
      />

      <form.Field
        name="shuttles_used"
        children={(field) => (
          <InputNumber
            name={field.name}
            value={field.state.value}
            onChange={(value) => field.handleChange(value ?? 0)}
            label="Shuttles Used"
            placeholder="Shuttles used"
            direction="row"
          />
        )}
      />

      <div className="flex gap-2 justify-end">
        <Button variant="outlined" onClick={onCancel} isLoading={isSubmitting}>
          Cancel
        </Button>
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
          children={([canSubmit, isSubmittingState]) => (
            <Button
              type="submit"
              disabled={!canSubmit}
              isLoading={(isSubmittingState as boolean) || isSubmitting}
            >
              Save
            </Button>
          )}
        />
      </div>
    </form>
  );
};
