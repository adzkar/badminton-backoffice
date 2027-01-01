import { useId, useState } from "react";
import { Icon } from "@iconify/react";
import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { Input } from "@/components/input/Input";
import { InputNumber } from "@/components/input/InputNumber";
import { InstructionBox } from "@/components/instructionBox/InstructionBox";
import { ROLES } from "@/constants/auth";
import { useGetProfile } from "@/services/auth";
import { useGetGroups } from "@/services/groups";
import { useGetPlayerPairs } from "@/services/player-pairs";
import { BracketPreview } from "./BracketPreview";
import { recommendBracket, type BracketSetup } from "./recommendBracket";
import type { GenerateBracketRound } from "@/types/matches";
import { useMessages } from "@/i18n/locale";
import { matches } from "@/i18n/messages/matches";

interface GenerateBracketModalProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
  /** Resolves when the request settles; the caller closes the modal on success. */
  onGenerate: (
    rounds: GenerateBracketRound[],
    secondPlaceSlots: number,
    includeThirdPlaceMatch: boolean,
  ) => Promise<unknown> | void;
  isGenerating?: boolean;
}

const MANUAL_SETUP: BracketSetup = {
  rounds: [{ name: "", sequence: 1, match_count: 1, points_to_win: 30 }],
  runnerUpSlots: 0,
};

export const GenerateBracketModal = (props: GenerateBracketModalProps) => {
  const { isOpen, onClose, tournamentId, onGenerate, isGenerating = false } = props;
  const messages = useMessages(matches);
  const t = messages.bracket;

  const helpId = useId();
  const runnerUpHelpId = useId();
  const [draft, setDraft] = useState<BracketSetup>();
  const [includeThirdPlaceMatch, setIncludeThirdPlaceMatch] = useState(true);

  const profile = useGetProfile();
  const roles = profile.data?.data.roles ?? [];
  const canReadGroups = roles.includes(ROLES.ADMIN) || roles.includes(ROLES.SUPERADMIN);
  const groups = useGetGroups(isOpen && canReadGroups ? tournamentId : "", { all: true });
  const groupCount = groups.data?.data.items.filter((group) => group.deleted_at == null).length;
  const pairs = useGetPlayerPairs(isOpen && canReadGroups && groupCount === 0 ? tournamentId : "", {
    page: 1,
    page_size: 1,
  });
  const recommendation = groupCount ? recommendBracket(groupCount, t.roundNameForSize) : undefined;
  const setup = draft ?? recommendation ?? MANUAL_SETUP;
  const { rounds, runnerUpSlots } = setup;
  const groupsUnavailable =
    profile.isError || (profile.isSuccess && !canReadGroups) || groups.isError;
  const recommendationMessage =
    recommendation && groupCount !== undefined
      ? t.recommendation.summary(
          groupCount,
          recommendation.runnerUpSlots,
          recommendation.bracketSize,
        )
      : groupCount === 0
        ? t.recommendation.noGroups(pairs.data?.data.total)
        : groupsUnavailable
          ? t.recommendation.loadFailed
          : t.recommendation.loading;

  const setRounds = (nextRounds: GenerateBracketRound[]) => {
    setDraft({ ...setup, rounds: nextRounds });
  };

  const addRound = () => {
    const nextSequence = rounds.length > 0 ? Math.max(...rounds.map((r) => r.sequence)) + 1 : 1;
    setRounds([...rounds, { name: "", sequence: nextSequence, match_count: 1, points_to_win: 21 }]);
  };

  const removeRound = (index: number) => {
    setRounds(rounds.filter((_, i) => i !== index));
  };

  const updateRound = (
    index: number,
    field: keyof GenerateBracketRound,
    value: string | number,
  ) => {
    const updated = [...rounds];
    updated[index] = { ...updated[index], [field]: value };
    setRounds(updated);
  };

  const handleGenerate = () => {
    if (isGenerating) return;
    const sortedRounds = [...rounds].sort((a, b) => a.sequence - b.sequence);
    onGenerate(sortedRounds, runnerUpSlots, includeThirdPlaceMatch);
  };

  const isValid =
    rounds.length > 0 && rounds.every((r) => r.name && r.match_count > 0 && r.points_to_win > 0);

  const rowField = (field: string, row: number) => ({
    "aria-label": t.rowField(field, row),
    "aria-describedby": helpId,
  });

  return (
    <Dialog
      isOpen={isOpen}
      onClose={isGenerating ? undefined : onClose}
      title={t.title}
      className="w-[48rem]"
    >
      <fieldset disabled={isGenerating} className="flex flex-col gap-6 py-4 min-w-0">
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-default p-3">
          <p role="status" className="min-w-0 grow text-sm text-secondary">
            {recommendationMessage}
          </p>
          {recommendation && (
            <Button size="small" variant="outlined" onClick={() => setDraft(recommendation)}>
              {t.recommendation.apply}
            </Button>
          )}
        </div>

        {/* Rounds configuration */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">{t.rounds}</h4>
            <Button
              variant="outlined"
              color="primary"
              size="small"
              onClick={addRound}
              icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            >
              {t.addRound}
            </Button>
          </div>

          <InstructionBox id={helpId} sections={t.help} />

          {/* Column headers (each field also has its own accessible name) */}
          <div aria-hidden className="flex items-center gap-2 px-3 max-sm:hidden">
            <div className="flex-1">
              <span className="text-xs text-secondary">{t.roundName}</span>
            </div>
            {[t.roundOrder, t.matchCount, t.targetScore].map((label) => (
              <div key={label} className="w-24">
                <span className="text-xs text-secondary">{label}</span>
              </div>
            ))}
            <div className="w-8"></div>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {rounds.map((round, index) => {
              const row = index + 1;
              const numberFields = [
                { key: "sequence", label: t.roundOrder, fallback: 1 },
                { key: "match_count", label: t.matchCount, fallback: 1 },
                { key: "points_to_win", label: t.targetScore, fallback: 21 },
              ] as const;

              return (
                <div
                  key={index}
                  className="flex flex-wrap items-end gap-2 p-3 bg-tertiary rounded-lg sm:flex-nowrap sm:items-center"
                >
                  <div className="basis-full sm:basis-0 sm:flex-1">
                    <Input
                      name={`round-${index}-name`}
                      value={round.name}
                      onChange={(e) => updateRound(index, "name", e.target.value)}
                      placeholder={t.roundName}
                      inputAttributes={{ "aria-label": t.rowField(t.roundName, row) }}
                    />
                  </div>
                  {/* The match count label has the longest word, so it gets more of a phone row. */}
                  {numberFields.map(({ key, label, fallback }) => (
                    <div
                      key={key}
                      className={`min-w-0 sm:w-24 sm:flex-none ${key === "match_count" ? "max-sm:flex-[1.5]" : "max-sm:flex-1"}`}
                    >
                      <span aria-hidden className="block text-xs text-secondary mb-1 sm:hidden">
                        {label}
                      </span>
                      <InputNumber
                        name={`round-${index}-${key}`}
                        value={round[key]}
                        onChange={(value) => updateRound(index, key, value ?? fallback)}
                        placeholder={label}
                        inputAttributes={rowField(label, row)}
                      />
                    </div>
                  ))}
                  <Button
                    variant="text"
                    color="danger"
                    size="small"
                    icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                    aria-label={t.removeRound(row)}
                    onClick={() => removeRound(index)}
                    disabled={rounds.length <= 1}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Advanced options */}
        <div className="grid gap-4 pt-4 border-t border-default sm:grid-cols-2">
          <InputNumber
            name="second-place-slots"
            label={t.runnerUpSlots}
            value={runnerUpSlots}
            onChange={(value) => setDraft({ ...setup, runnerUpSlots: value ?? 0 })}
            inputAttributes={{ "aria-describedby": runnerUpHelpId }}
          />
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="third-place"
              checked={includeThirdPlaceMatch}
              onChange={(e) => {
                setDraft(setup);
                setIncludeThirdPlaceMatch(e.target.checked);
              }}
              className="rounded border-default"
            />
            <label htmlFor="third-place" className="text-sm cursor-pointer">
              {t.thirdPlace}
            </label>
          </div>
        </div>

        <InstructionBox
          id={runnerUpHelpId}
          sections={[{ title: t.runnerUpHelpTitle, body: t.runnerUpSlotsHelp }]}
        />

        <BracketPreview
          rounds={rounds}
          qualifyingPairs={groupCount ? groupCount + runnerUpSlots : undefined}
          includeThirdPlaceMatch={includeThirdPlaceMatch}
        />

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t border-default">
          <Button variant="outlined" onClick={onClose} disabled={isGenerating}>
            {messages.cancel}
          </Button>
          <Button
            variant="filled"
            color="primary"
            onClick={handleGenerate}
            disabled={!isValid || isGenerating}
            isLoading={isGenerating}
            icon={<Icon icon="lucide:wand-2" className="w-4 h-4" />}
          >
            {t.submit}
          </Button>
        </div>
      </fieldset>
    </Dialog>
  );
};
