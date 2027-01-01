import { Dialog } from "@/components/dialog/Dialog";
import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/button/Button";
import { Select } from "@/components/input/Select";
import { Input } from "@/components/input/Input";
import type { SelectOption } from "@/components/input/types";
import type { MatchListItem, CorrectScoreRequest } from "@/types/matches";
import { formatPairLabel } from "@/utils/pair";
import { useMessages } from "@/i18n/locale";
import { matchActions } from "@/i18n/messages/matchActions";
import { matches as matchMessages } from "@/i18n/messages/matches";

export interface CorrectScoreModalProps {
  match: MatchListItem;
  isOpen: boolean;
  onClose: () => void;
  /** Resolves when the request settles; the caller closes the modal on success. */
  onSubmit: (data: CorrectScoreRequest) => Promise<unknown> | void;
  isLoading?: boolean;
}

export const CorrectScoreModal = (props: CorrectScoreModalProps) => {
  const { match, isOpen, onClose, onSubmit, isLoading = false } = props;
  const t = useMessages(matchActions);
  const { tbd } = useMessages(matchMessages);

  const form = useForm({
    defaultValues: {
      winner_id: match.winner_id || "",
      winner_score: match.winner_score || 0,
      loser_score: match.loser_score || 0,
      shuttles_used: match.shuttles_used || 0,
    },
    onSubmit: async ({ value }) => {
      await onSubmit(value);
    },
  });

  const winnerOptions: SelectOption<string>[] = [match.pair_a, match.pair_b].flatMap((pair) =>
    pair ? [{ label: formatPairLabel(pair, tbd, tbd), value: pair.id }] : [],
  );

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.correct.title}>
      <div className="mb-4">
        <div className="text-sm text-secondary mb-2">
          {formatPairLabel(match.pair_a, tbd, tbd)} vs {formatPairLabel(match.pair_b, tbd, tbd)}
        </div>
        <div className="text-xs text-muted">
          {t.correct.currentScore(match.winner_score || 0, match.loser_score || 0)}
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
            onChange: ({ value }) => (!value ? t.form.winnerRequired : undefined),
          }}
        >
          {(field) => (
            <Select
              label={t.form.winner}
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
            onChange: ({ value }) => (value <= 0 ? t.form.winnerScoreInvalid : undefined),
          }}
        >
          {(field) => (
            <Input
              label={t.form.winnerScore}
              name="winner_score"
              type="number"
              inputMode="numeric"
              className="text-xl tabular-nums"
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
            onChange: ({ value }) => (value < 0 ? t.form.loserScoreInvalid : undefined),
          }}
        >
          {(field) => (
            <Input
              label={t.form.loserScore}
              name="loser_score"
              type="number"
              inputMode="numeric"
              className="text-xl tabular-nums"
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
              label={t.form.shuttlesUsed}
              name="shuttles_used"
              type="number"
              inputMode="numeric"
              className="text-xl tabular-nums"
              value={field.state.value.toString()}
              onChange={(e) => field.handleChange(Number(e.target.value))}
              error={field.state.meta.errors[0]}
            />
          )}
        </form.Field>

        <div className="flex gap-3 pt-4 max-md:flex-wrap max-md:sticky max-md:bottom-0 max-md:bg-secondary max-md:pb-1">
          <Button
            type="button"
            variant="outlined"
            color="other"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 max-md:flex-auto"
          >
            {t.cancel}
          </Button>
          <Button
            type="submit"
            color="primary"
            isLoading={isLoading}
            className="flex-1 max-md:flex-auto"
          >
            {t.correct.submit}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
