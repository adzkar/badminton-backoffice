import { Dialog } from "@/components/dialog/Dialog";
import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/button/Button";
import { Select } from "@/components/input/Select";
import { Input } from "@/components/input/Input";
import type { SelectOption } from "@/components/input/types";
import type { MatchListItem, CorrectScoreRequest } from "@/types/matches";

export interface CorrectScoreModalProps {
  match: MatchListItem;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CorrectScoreRequest) => void;
  isLoading?: boolean;
}

export const CorrectScoreModal = (props: CorrectScoreModalProps) => {
  const { match, isOpen, onClose, onSubmit, isLoading = false } = props;

  const form = useForm({
    defaultValues: {
      winner_id: match.winner_id || "",
      winner_score: match.winner_score || 0,
      loser_score: match.loser_score || 0,
      shuttles_used: match.shuttles_used || 0,
    },
    onSubmit: async ({ value }) => {
      onSubmit(value);
      onClose();
    },
  });

  const winnerOptions: SelectOption<string>[] = [
    {
      label: `${match.pair_a.player_1.name} / ${match.pair_a.player_2.name}`,
      value: match.pair_a.id,
    },
    {
      label: `${match.pair_b.player_1.name} / ${match.pair_b.player_2.name}`,
      value: match.pair_b.id,
    },
  ];

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Correct Score" className="min-w-96">
      <div className="mb-4">
        <div className="text-sm text-secondary mb-2">
          {match.pair_a.player_1.name} / {match.pair_a.player_2.name} vs{" "}
          {match.pair_b.player_1.name} / {match.pair_b.player_2.name}
        </div>
        <div className="text-xs text-muted">
          Current score: {match.winner_score || 0} - {match.loser_score || 0}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="space-y-4"
      >
        <form.Field
          name="winner_id"
          validators={{
            onChange: ({ value }) => (!value ? "Winner is required" : undefined),
          }}
        >
          {(field) => (
            <Select
              label="Winner"
              name="winner"
              value={field.state.value}
              options={winnerOptions}
              onChange={field.handleChange}
              error={field.state.meta.errors[0]}
              required
            />
          )}
        </form.Field>

        <form.Field
          name="winner_score"
          validators={{
            onChange: ({ value }) =>
              value <= 0 ? "Winner score must be greater than 0" : undefined,
          }}
        >
          {(field) => (
            <Input
              label="Winner Score"
              name="winner_score"
              type="number"
              value={field.state.value.toString()}
              onChange={(e) => field.handleChange(Number(e.target.value))}
              error={field.state.meta.errors[0]}
              required
            />
          )}
        </form.Field>

        <form.Field
          name="loser_score"
          validators={{
            onChange: ({ value }) => (value < 0 ? "Loser score cannot be negative" : undefined),
          }}
        >
          {(field) => (
            <Input
              label="Loser Score"
              name="loser_score"
              type="number"
              value={field.state.value.toString()}
              onChange={(e) => field.handleChange(Number(e.target.value))}
              error={field.state.meta.errors[0]}
              required
            />
          )}
        </form.Field>

        <form.Field name="shuttles_used">
          {(field) => (
            <Input
              label="Shuttles Used"
              name="shuttles_used"
              type="number"
              value={field.state.value.toString()}
              onChange={(e) => field.handleChange(Number(e.target.value))}
              error={field.state.meta.errors[0]}
            />
          )}
        </form.Field>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outlined"
            color="other"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button type="submit" color="primary" isLoading={isLoading} className="flex-1">
            Update Score
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
