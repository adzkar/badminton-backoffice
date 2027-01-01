import { useState } from "react";
import { Icon } from "@iconify/react";
import { useGetMatches } from "@/services/matches";
import { Button } from "@/components/button/Button";
import { GenerateBracketModal } from "./GenerateBracketModal";
import { KnockoutBracketView } from "./KnockoutBracketView";
import { KnockoutListView } from "./KnockoutListView";
import type { PhaseViewProps } from "./type";
import type { GenerateBracketRound } from "@/types/matches";
import { useMessages } from "@/i18n/locale";
import { matchesPage } from "@/i18n/messages/matchesPage";
import { matches } from "@/i18n/messages/matches";

export const KnockoutPhaseView = (
  props: PhaseViewProps & {
    onGenerateBracket: (
      rounds: GenerateBracketRound[],
      secondPlaceSlots: number,
      includeThirdPlaceMatch: boolean,
    ) => Promise<boolean>;
    isGenerating?: boolean;
  },
) => {
  const {
    phaseId,
    tournamentId,
    onMatchClick,
    onEditMatch,
    onGenerateBracket,
    isGenerating = false,
  } = props;

  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const t = useMessages(matchesPage).views;
  const generateLabel = useMessages(matches).bracket.submit;
  const [viewMode, setViewMode] = useState<"bracket" | "list">("bracket");

  const { data: matchesData } = useGetMatches(tournamentId, {
    phase_id: phaseId,
    page: 1,
    page_size: 1,
  });

  const hasMatches = (matchesData?.data.total ?? 0) > 0;

  const handleGenerate = async (
    rounds: GenerateBracketRound[],
    secondPlaceSlots: number,
    includeThirdPlaceMatch: boolean,
  ) => {
    const ok = await onGenerateBracket(rounds, secondPlaceSlots, includeThirdPlaceMatch);
    if (ok) setIsGenerateModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <GenerateBracketModal
        key={`${tournamentId}:${phaseId}`}
        isOpen={isGenerateModalOpen}
        onClose={() => setIsGenerateModalOpen(false)}
        tournamentId={tournamentId}
        onGenerate={handleGenerate}
        isGenerating={isGenerating}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 bg-tertiary p-1 rounded-lg">
          <Button
            variant={viewMode === "bracket" ? "filled" : "text"}
            color="primary"
            size="small"
            onClick={() => setViewMode("bracket")}
            icon={<Icon icon="lucide:git-fork" className="w-4 h-4" />}
          >
            {t.bracket}
          </Button>
          <Button
            variant={viewMode === "list" ? "filled" : "text"}
            color="primary"
            size="small"
            onClick={() => setViewMode("list")}
            icon={<Icon icon="lucide:list" className="w-4 h-4" />}
          >
            {t.list}
          </Button>
        </div>

        {!hasMatches && (
          <Button
            variant="filled"
            color="primary"
            onClick={() => setIsGenerateModalOpen(true)}
            disabled={isGenerating}
            icon={<Icon icon="lucide:wand-2" className="w-4 h-4" />}
          >
            {generateLabel}
          </Button>
        )}
      </div>

      <div className="bg-secondary rounded-lg border border-default p-4">
        {viewMode === "bracket" ? (
          <KnockoutBracketView
            phaseId={phaseId}
            tournamentId={tournamentId}
            onMatchClick={onMatchClick}
            onEditMatch={onEditMatch}
            onRequestGenerate={() => !isGenerating && setIsGenerateModalOpen(true)}
          />
        ) : (
          <KnockoutListView
            phaseId={phaseId}
            tournamentId={tournamentId}
            onMatchClick={onMatchClick}
            onEditMatch={onEditMatch}
          />
        )}
      </div>
    </div>
  );
};
