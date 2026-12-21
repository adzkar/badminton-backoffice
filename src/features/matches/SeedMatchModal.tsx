import { Dialog } from "@/components/dialog/Dialog";
import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/button/Button";
import { Select } from "@/components/input/Select";
import type { SelectOption } from "@/components/input/types";
import type { MatchListItem, SeedMatchRequest } from "@/types/matches";
import type { PlayerPair } from "@/types/player-pairs";
import { useMessages } from "@/i18n/locale";
import { matches } from "@/i18n/messages/matches";

export interface SeedMatchModalProps {
  match: MatchListItem;
  isOpen: boolean;
  onClose: () => void;
  /** Resolves when the request settles; the caller closes the modal on success. */
  onSubmit: (data: SeedMatchRequest) => Promise<unknown> | void;
  isLoading?: boolean;
  playerPairs: PlayerPair[];
}

export const SeedMatchModal = (props: SeedMatchModalProps) => {
  const { match, isOpen, onClose, onSubmit, isLoading = false, playerPairs } = props;

  const t = useMessages(matches).assignPairs;
  const cancel = useMessages(matches).cancel;

  const form = useForm({
    defaultValues: {
      pair_a_id: match.pair_a?.id || "",
      pair_b_id: match.pair_b?.id || "",
    },
    onSubmit: async ({ value }) => {
      await onSubmit({
        pair_a_id: value.pair_a_id || undefined,
        pair_b_id: value.pair_b_id || undefined,
      });
    },
  });

  const pairOptions: SelectOption<string>[] = playerPairs.map((pair) => ({
    label: `${pair.player1.name} / ${pair.player2.name} (${pair.player1.community.name})`,
    value: pair.id,
  }));

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.title}>
      <div className="mb-4">
        <div className="text-sm text-secondary mb-2">{t.description}</div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="space-y-4"
      >
        <form.Field
          name="pair_a_id"
          validators={{
            onChangeAsync: async ({ value, fieldApi }) => {
              const pairBId = fieldApi.form.getFieldValue("pair_b_id");
              if (value && value === pairBId) {
                return t.mustDiffer;
              }
              return undefined;
            },
          }}
        >
          {(field) => (
            <Select
              label={t.pairA}
              name="pair_a"
              value={field.state.value}
              options={pairOptions}
              onChange={field.handleChange}
              error={field.state.meta.errors[0]}
              isSearchable
            />
          )}
        </form.Field>

        <form.Field
          name="pair_b_id"
          validators={{
            onChangeAsync: async ({ value, fieldApi }) => {
              const pairAId = fieldApi.form.getFieldValue("pair_a_id");
              if (value && value === pairAId) {
                return t.mustDiffer;
              }
              return undefined;
            },
          }}
        >
          {(field) => (
            <Select
              label={t.pairB}
              name="pair_b"
              value={field.state.value}
              options={pairOptions}
              onChange={field.handleChange}
              error={field.state.meta.errors[0]}
              isSearchable
            />
          )}
        </form.Field>

        <div className="flex gap-3 pt-4 max-md:sticky max-md:bottom-0 max-md:bg-secondary max-md:pb-1">
          <Button
            type="button"
            variant="outlined"
            color="other"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1"
          >
            {cancel}
          </Button>
          <Button type="submit" color="primary" isLoading={isLoading} className="flex-1">
            {t.submit}
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
