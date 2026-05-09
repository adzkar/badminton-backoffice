import { useMemo } from "react";
import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { Select } from "@/components/input/Select";
import { Input } from "@/components/input/Input";
import type { SelectOption } from "@/components/input/types";
import type { FormRules } from "@/types/form";
import type { CreatePlayerPairRequest, PairStatus } from "@/types/player-pairs";
import type { Player } from "@/types/players";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";
import { PAIR_STATUS_CONFIG } from "./type";

interface PlayerPairFormProps {
  initialValues?: Partial<CreatePlayerPairRequest>;
  onSubmit?: (data: CreatePlayerPairRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  players: Player[];
}

export const PlayerPairForm = (props: PlayerPairFormProps) => {
  const { initialValues, onSubmit, onCancel, isSubmitting = false, players } = props;

  const playerOptions: SelectOption<string>[] = useMemo(() => {
    return players.map((player) => ({
      label: `${player.name} (${player.community.name})`,
      value: player.id,
    }));
  }, [players]);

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
                options={playerOptions}
                onChange={(value) => field.handleChange(value)}
                label="Player 1"
                placeholder="Select player 1"
                direction="row"
                error={errorText}
                isSearchable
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
                options={playerOptions}
                onChange={(value) => field.handleChange(value)}
                label="Player 2"
                placeholder="Select player 2"
                direction="row"
                error={errorText}
                isSearchable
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
