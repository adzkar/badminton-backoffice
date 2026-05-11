import { Button } from "@/components/button/Button";
import FormValidator from "@/components/form/FormValidator";
import { InputNumber } from "@/components/input/InputNumber";
import { Select } from "@/components/input/Select";
import type { FormRules } from "@/types/form";
import type { CreateMatchRequest, UpdateMatchRequest } from "@/types/matches";
import type { Round } from "@/types/rounds";
import type { Court } from "@/types/courts";
import type { PlayerPair } from "@/types/player-pairs";
import { validator } from "@/utils/form";
import { useForm } from "@tanstack/react-form";
import type { SelectOption } from "@/components/input/types";
import { DateTimePicker } from "@/components/input/DateTimePicker";

interface MatchFormProps {
  initialValues?: Partial<CreateMatchRequest & UpdateMatchRequest>;
  onSubmit?: (data: CreateMatchRequest) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  rounds: Round[];
  courts: Court[];
  playerPairs: PlayerPair[];
}

export const MatchForm = (props: MatchFormProps) => {
  const {
    initialValues,
    onSubmit,
    onCancel,
    isSubmitting = false,
    rounds,
    courts,
    playerPairs,
  } = props;

  const form = useForm({
    defaultValues: {
      round_id: initialValues?.round_id ?? "",
      pair_a_id: initialValues?.pair_a_id ?? "",
      pair_b_id: initialValues?.pair_b_id ?? "",
      court_id: initialValues?.court_id ?? "",
      points_to_win: initialValues?.points_to_win ?? 21,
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

  const pairOptions: SelectOption<string>[] = playerPairs.map((p) => ({
    value: p.id,
    label: `${p.player1.name} & ${p.player2.name}`,
  }));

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
            onChange={(value) => field.handleChange(value)}
            options={pairOptions}
            label="Pair A"
            placeholder="Select pair A (optional)"
            direction="row"
          />
        )}
      />

      <form.Field
        name="pair_b_id"
        children={(field) => (
          <Select<string>
            name={field.name}
            value={field.state.value}
            onChange={(value) => field.handleChange(value)}
            options={pairOptions}
            label="Pair B"
            placeholder="Select pair B (optional)"
            direction="row"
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
            label="Points to Win"
            placeholder="Points to win"
            direction="row"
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
