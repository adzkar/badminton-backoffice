import { useState } from "react";
import { Icon } from "@iconify/react";
import { useGetMatches } from "@/services/matches";
import { useGetRounds } from "@/services/rounds";
import { Button } from "@/components/button/Button";
import { EmptyData } from "@/components/emptyData/EmptyData";
import { BracketTree } from "./BracketTree";
import { MatchesList } from "./MatchesList";
import { GenerateBracketModal } from "./GenerateBracketModal";
import type { PhaseViewProps } from "./type";
import type { PageSizeType } from "@/components/pagination/type";
import type { GenerateBracketRound } from "@/types/matches";

export const KnockoutPhaseView = (
  props: PhaseViewProps & {
    onGenerateBracket: (
      rounds: GenerateBracketRound[],
      secondPlaceSlots: number,
      includeThirdPlaceMatch: boolean,
    ) => void;
    isGenerating?: boolean;
  },
) => {
  const { phaseId, tournamentId, onMatchClick, onGenerateBracket, isGenerating = false } = props;

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"bracket" | "list">("bracket");

  const { data: matchesData, isLoading: matchesLoading } = useGetMatches(tournamentId, {
    phase_id: phaseId,
    page,
    page_size: pageSize,
  });

  const { data: roundsData } = useGetRounds(phaseId);

  const matches = matchesData?.data.items ?? [];
  const rounds = roundsData?.data.items ?? [];
  const hasMatches = matches.length > 0;

  // Transform rounds and matches to bracket data format
  const bracketRounds = rounds.map((round) => ({
    id: round.id,
    name: round.name,
    sequence: round.sequence,
    matches: matches
      .filter((m) => m.round_id === round.id)
      .map((m) => ({
        id: m.id,
        next_match_id: m.next_match_id,
        next_match_slot: m.next_match_slot,
        status: m.status,
        scheduled_at: m.scheduled_at,
        court_id: m.court_id,
      })),
  }));

  const handleGenerate = (
    rounds: GenerateBracketRound[],
    secondPlaceSlots: number,
    includeThirdPlaceMatch: boolean,
  ) => {
    onGenerateBracket(rounds, secondPlaceSlots, includeThirdPlaceMatch);
    setIsGenerateModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Generate Bracket Modal */}
      <GenerateBracketModal
        isOpen={isGenerateModalOpen}
        onClose={() => setIsGenerateModalOpen(false)}
        phaseId={phaseId}
        onGenerate={handleGenerate}
        isGenerating={isGenerating}
      />

      {/* Header with view toggle */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-tertiary p-1 rounded-lg">
          <Button
            variant={viewMode === "bracket" ? "filled" : "text"}
            color="primary"
            size="small"
            onClick={() => setViewMode("bracket")}
            icon={<Icon icon="lucide:git-fork" className="w-4 h-4" />}
          >
            Bracket
          </Button>
          <Button
            variant={viewMode === "list" ? "filled" : "text"}
            color="primary"
            size="small"
            onClick={() => setViewMode("list")}
            icon={<Icon icon="lucide:list" className="w-4 h-4" />}
          >
            List
          </Button>
        </div>

        {!hasMatches && (
          <Button
            variant="filled"
            color="primary"
            onClick={() => setIsGenerateModalOpen(true)}
            icon={<Icon icon="lucide:wand-2" className="w-4 h-4" />}
          >
            Generate Bracket
          </Button>
        )}
      </div>

      {/* Content */}
      {viewMode === "bracket" ? (
        <div className="bg-secondary rounded-lg border border-default p-4">
          {hasMatches ? (
            <BracketTree rounds={bracketRounds} onMatchClick={(id) => onMatchClick?.(id)} />
          ) : (
            <div className="py-12">
              <EmptyData text="No bracket generated yet. Click the button above to generate a bracket." />
              <div className="flex justify-center mt-4">
                <Button
                  variant="filled"
                  color="primary"
                  onClick={() => setIsGenerateModalOpen(true)}
                  icon={<Icon icon="lucide:wand-2" className="w-4 h-4" />}
                >
                  Generate Bracket
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-secondary rounded-lg border border-default p-4">
          <MatchesList
            matches={matches}
            isLoading={matchesLoading}
            total={matchesData?.data.total ?? 0}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            onViewDetail={(id) => onMatchClick?.(id)}
            onEdit={(id) => onMatchClick?.(id)}
            onDelete={() => {}}
            emptyText={hasMatches ? "No matches found." : "No bracket generated yet."}
          />
        </div>
      )}
    </div>
  );
};
