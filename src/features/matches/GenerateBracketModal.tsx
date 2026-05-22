import { useState } from "react";
import { Icon } from "@iconify/react";
import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { Input } from "@/components/input/Input";
import { InputNumber } from "@/components/input/InputNumber";
import type { GenerateBracketRound } from "@/types/matches";

interface GenerateBracketModalProps {
  isOpen: boolean;
  onClose: () => void;
  phaseId: string;
  onGenerate: (
    rounds: GenerateBracketRound[],
    secondPlaceSlots: number,
    includeThirdPlaceMatch: boolean,
  ) => void;
  isGenerating?: boolean;
}

export const GenerateBracketModal = (props: GenerateBracketModalProps) => {
  const { isOpen, onClose, onGenerate, isGenerating = false } = props;

  const [rounds, setRounds] = useState<GenerateBracketRound[]>([
    { name: "Round of 32", sequence: 1, match_count: 16, points_to_win: 30 },
    { name: "Round of 16", sequence: 2, match_count: 8, points_to_win: 30 },
    { name: "Quarter Finals", sequence: 3, match_count: 4, points_to_win: 30 },
    { name: "Semi Finals", sequence: 4, match_count: 2, points_to_win: 30 },
    { name: "Final", sequence: 5, match_count: 1, points_to_win: 30 },
  ]);
  const [secondPlaceSlots, setSecondPlaceSlots] = useState(2);
  const [includeThirdPlaceMatch, setIncludeThirdPlaceMatch] = useState(true);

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
    const sortedRounds = [...rounds].sort((a, b) => a.sequence - b.sequence);
    onGenerate(sortedRounds, secondPlaceSlots, includeThirdPlaceMatch);
  };

  const isValid =
    rounds.length > 0 && rounds.every((r) => r.name && r.match_count > 0 && r.points_to_win > 0);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Generate Bracket">
      <div className="flex flex-col gap-6 py-4">
        {/* Rounds configuration */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Rounds</h4>
            <Button
              variant="outlined"
              color="primary"
              size="small"
              onClick={addRound}
              icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            >
              Add Round
            </Button>
          </div>

          {/* Column headers */}
          <div className="flex items-center gap-2 px-3">
            <div className="flex-1">
              <span className="text-xs text-secondary">Round Name</span>
            </div>
            <div className="w-24">
              <span className="text-xs text-secondary">Sequence</span>
            </div>
            <div className="w-24">
              <span className="text-xs text-secondary">Matches</span>
            </div>
            <div className="w-24">
              <span className="text-xs text-secondary">Points</span>
            </div>
            <div className="w-8"></div>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {rounds.map((round, index) => (
              <div key={index} className="flex items-center gap-2 p-3 bg-tertiary rounded-lg">
                <div className="flex-1">
                  <Input
                    name={`round-${index}-name`}
                    value={round.name}
                    onChange={(e) => updateRound(index, "name", e.target.value)}
                    placeholder="Round name"
                  />
                </div>
                <div className="w-24">
                  <InputNumber
                    name={`round-${index}-sequence`}
                    value={round.sequence}
                    onChange={(value) => updateRound(index, "sequence", value ?? 1)}
                    placeholder="Seq"
                  />
                </div>
                <div className="w-24">
                  <InputNumber
                    name={`round-${index}-matches`}
                    value={round.match_count}
                    onChange={(value) => updateRound(index, "match_count", value ?? 1)}
                    placeholder="Matches"
                  />
                </div>
                <div className="w-24">
                  <InputNumber
                    name={`round-${index}-points`}
                    value={round.points_to_win}
                    onChange={(value) => updateRound(index, "points_to_win", value ?? 21)}
                    placeholder="Points"
                  />
                </div>
                <Button
                  variant="text"
                  color="danger"
                  size="small"
                  icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
                  onClick={() => removeRound(index)}
                  disabled={rounds.length <= 1}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Advanced options */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-default">
          <div>
            <label className="text-sm text-secondary mb-1 block">Second Place Slots</label>
            <InputNumber
              name="second-place-slots"
              value={secondPlaceSlots}
              onChange={(value) => setSecondPlaceSlots(value ?? 0)}
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="third-place"
              checked={includeThirdPlaceMatch}
              onChange={(e) => setIncludeThirdPlaceMatch(e.target.checked)}
              className="rounded border-default"
            />
            <label htmlFor="third-place" className="text-sm cursor-pointer">
              Include 3rd place match
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t border-default">
          <Button variant="outlined" onClick={onClose} disabled={isGenerating}>
            Cancel
          </Button>
          <Button
            variant="filled"
            color="primary"
            onClick={handleGenerate}
            disabled={!isValid || isGenerating}
            isLoading={isGenerating}
            icon={<Icon icon="lucide:wand-2" className="w-4 h-4" />}
          >
            Generate Bracket
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
