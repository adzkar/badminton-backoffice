import { useState, useMemo } from "react";
import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { Select } from "@/components/input/Select";
import { Input } from "@/components/input/Input";
import type { SelectOption } from "@/components/input/types";
import type { FormRules } from "@/types/form";
import type { CreatePlayerPairRequest, PairStatus } from "@/types/player-pairs";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";
import { PAIR_STATUS_CONFIG } from "./type";
import { usePlayersInfinite } from "@/services/players/usePlayersInfinite";
import { useDebounce } from "@/hooks/useDebounce";

interface PlayerPairFormProps {
  initialValues?: Partial<CreatePlayerPairRequest>;
  onSubmit?: (data: CreatePlayerPairRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  tournamentId: string;
}

export const PlayerPairForm = (props: PlayerPairFormProps) => {
  const { initialValues, onSubmit, onCancel, isSubmitting = false, tournamentId } = props;

  // Player 1 search state
  const [player1Search, setPlayer1Search] = useState("");
  const debouncedPlayer1Search = useDebounce(player1Search, 300);

  // Player 2 search state
  const [player2Search, setPlayer2Search] = useState("");
  const debouncedPlayer2Search = useDebounce(player2Search, 300);

  // Infinite scroll hooks for players
  const {
    players: player1Options,
    isLoading: isLoadingPlayer1,
    isLoadingMore: isLoadingMorePlayer1,
    hasMore: hasMorePlayer1,
    loadMore: loadMorePlayer1,
  } = usePlayersInfinite({
    tournamentId,
    search: debouncedPlayer1Search,
    limit: 20,
  });

  const {
    players: player2Options,
    isLoading: isLoadingPlayer2,
    isLoadingMore: isLoadingMorePlayer2,
    hasMore: hasMorePlayer2,
    loadMore: loadMorePlayer2,
  } = usePlayersInfinite({
    tournamentId,
    search: debouncedPlayer2Search,
    limit: 20,
  });

  const player1SelectOptions: SelectOption<string>[] = useMemo(() => {
    return player1Options.map((player) => ({
      label: `${player.name} (${player.community.name})`,
      value: player.id,
    }));
  }, [player1Options]);

  const player2SelectOptions: SelectOption<string>[] = useMemo(() => {
    return player2Options.map((player) => ({
      label: `${player.name} (${player.community.name})`,
      value: player.id,
    }));
  }, [player2Options]);

  const statusOptions: SelectOption<PairStatus>[] = useMemo(() => {
    return (Object.keys(PAIR_STATUS_CONFIG) as PairStatus[]).map((status) => ({
      label: PAIR_STATUS_CONFIG[status].label,
      value: status,
    }));
  }, []);

  const form = useForm({
    defaultValues: {
      player1_id: initialValues?.player1_id ?? "",
      player2_id: initialValues?.player2_id ?? "",
      status: initialValues?.status ?? ("active" as PairStatus),
      notes: initialValues?.notes ?? "",
    } satisfies CreatePlayerPairRequest,
    onSubmit: async ({ value }) => {
      onSubmit?.(value);
    },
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
        name="player1_id"
        validators={{ onChange: (e) => validator(e.value, ["required"]) }}
        children={(field) => (
          <FormValidator
            validationKey={field.state.meta.errors.join(",") as FormRules}
            fieldAPI={field}
          >
            {(errorText) => (
              <Select
                name={field.name}
                value={field.state.value}
                options={player1SelectOptions}
                onChange={(value) => field.handleChange(value)}
                label="Player 1"
                placeholder="Select player 1"
                direction="row"
                error={errorText}
                isSearchable
                onSearch={setPlayer1Search}
                isLoading={isLoadingPlayer1}
                onLoadMore={loadMorePlayer1}
                hasMore={hasMorePlayer1}
                isLoadingMore={isLoadingMorePlayer1}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field
        name="player2_id"
        validators={{ onChange: (e) => validator(e.value, ["required"]) }}
        children={(field) => (
          <FormValidator
            validationKey={field.state.meta.errors.join(",") as FormRules}
            fieldAPI={field}
          >
            {(errorText) => (
              <Select
                name={field.name}
                value={field.state.value}
                options={player2SelectOptions}
                onChange={(value) => field.handleChange(value)}
                label="Player 2"
                placeholder="Select player 2"
                direction="row"
                error={errorText}
                isSearchable
                onSearch={setPlayer2Search}
                isLoading={isLoadingPlayer2}
                onLoadMore={loadMorePlayer2}
                hasMore={hasMorePlayer2}
                isLoadingMore={isLoadingMorePlayer2}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field
        name="status"
        validators={{ onChange: (e) => validator(e.value, ["required"]) }}
        children={(field) => (
          <FormValidator
            validationKey={field.state.meta.errors.join(",") as FormRules}
            fieldAPI={field}
          >
            {(errorText) => (
              <Select
                name={field.name}
                value={field.state.value}
                options={statusOptions}
                onChange={(value) => field.handleChange(value as PairStatus)}
                label="Status"
                placeholder="Select status"
                direction="row"
                error={errorText}
              />
            )}
          </FormValidator>
        )}
      />

      <form.Field
        name="notes"
        children={(field) => (
          <Input
            name={field.name}
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
            label="Notes"
            placeholder="Optional notes"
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
