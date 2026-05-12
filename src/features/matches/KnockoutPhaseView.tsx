import { useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import {
  useGetMatches,
  useStartMatch,
  useCompleteMatch,
  useWalkoverMatch,
  useCorrectScore,
  useSeedMatch,
} from "@/services/matches";
import { useGetRounds } from "@/services/rounds";
import { useGetPlayerPairs } from "@/services/player-pairs";
import { Button } from "@/components/button/Button";
import { EmptyData } from "@/components/emptyData/EmptyData";
import { BracketTree } from "./BracketTree";
import { MatchesList } from "./MatchesList";
import { GenerateBracketModal } from "./GenerateBracketModal";
import { CompleteMatchModal } from "./CompleteMatchModal";
import { WalkoverModal } from "./WalkoverModal";
import { CorrectScoreModal } from "./CorrectScoreModal";
import { SeedMatchModal } from "./SeedMatchModal";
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
  const {
    phaseId,
    tournamentId,
    onMatchClick,
    onEditMatch,
    onGenerateBracket,
    isGenerating = false,
  } = props;

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"bracket" | "list">("bracket");

  // Modal states for match actions
  const [completeMatchId, setCompleteMatchId] = useState<string | null>(null);
  const [walkoverMatchId, setWalkoverMatchId] = useState<string | null>(null);
  const [correctScoreMatchId, setCorrectScoreMatchId] = useState<string | null>(null);
  const [seedMatchId, setSeedMatchId] = useState<string | null>(null);

  const {
    data: matchesData,
    isLoading: matchesLoading,
    refetch: refetchMatches,
  } = useGetMatches(tournamentId, {
    phase_id: phaseId,
    page,
    page_size: pageSize,
  });

  const { data: roundsData } = useGetRounds(phaseId);
  const { data: playerPairsData } = useGetPlayerPairs(tournamentId, {
    page: 1,
    page_size: 100,
  });

  // Mutations
  const startMatchMutation = useStartMatch(tournamentId);
  const completeMatchMutation = useCompleteMatch(tournamentId);
  const walkoverMatchMutation = useWalkoverMatch(tournamentId);
  const correctScoreMutation = useCorrectScore(tournamentId);
  const seedMatchMutation = useSeedMatch(tournamentId);

  const matches = matchesData?.data.items ?? [];
  const rounds = roundsData?.data.items ?? [];
  const playerPairs = playerPairsData?.data.items ?? [];
  const hasMatches = matches.length > 0;

  // Get current match for modals
  const completeMatch = useMemo(
    () => matches.find((m) => m.id === completeMatchId),
    [matches, completeMatchId],
  );
  const walkoverMatch = useMemo(
    () => matches.find((m) => m.id === walkoverMatchId),
    [matches, walkoverMatchId],
  );
  const correctScoreMatch = useMemo(
    () => matches.find((m) => m.id === correctScoreMatchId),
    [matches, correctScoreMatchId],
  );
  const seedMatch = useMemo(
    () => matches.find((m) => m.id === seedMatchId),
    [matches, seedMatchId],
  );

  // Transform rounds and matches to bracket data format
  const bracketRounds = rounds.map((round) => ({
    id: round.id,
    name: round.name,
    sequence: round.sequence,
    matches: matches
      .filter((m) => m.round_id.id === round.id)
      .map((m) => ({
        id: m.id,
        next_match_id: m.next_match_id,
        next_match_slot: m.next_match_slot,
        status: m.status,
        scheduled_at: m.scheduled_at,
        court: m.court,
        pair_a: m.pair_a,
        pair_b: m.pair_b,
        winner_id: m.winner_id,
        winner_score: m.winner_score,
      })),
  }));

  // Match action handlers
  const handleStartMatch = async (matchId: string) => {
    await startMatchMutation.mutateAsync(matchId);
    await refetchMatches();
  };

  const handleCompleteMatch = async (data: {
    winner_id: string;
    winner_score: number;
    loser_score: number;
    shuttles_used?: number;
  }) => {
    if (!completeMatchId) return;
    await completeMatchMutation.mutateAsync({ id: completeMatchId, data });
    setCompleteMatchId(null);
    await refetchMatches();
  };

  const handleWalkoverMatch = async (data: { winner_id: string; walkover_reason: string }) => {
    if (!walkoverMatchId) return;
    await walkoverMatchMutation.mutateAsync({ id: walkoverMatchId, data });
    setWalkoverMatchId(null);
    await refetchMatches();
  };

  const handleCorrectScore = async (data: {
    winner_id: string;
    winner_score: number;
    loser_score: number;
    shuttles_used?: number;
  }) => {
    if (!correctScoreMatchId) return;
    await correctScoreMutation.mutateAsync({ id: correctScoreMatchId, data });
    setCorrectScoreMatchId(null);
    await refetchMatches();
  };

  const handleSeedMatch = async (data: { pair_a_id?: string; pair_b_id?: string }) => {
    if (!seedMatchId) return;
    await seedMatchMutation.mutateAsync({ id: seedMatchId, data });
    setSeedMatchId(null);
    await refetchMatches();
  };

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

      {/* Modals */}
      {completeMatch && (
        <CompleteMatchModal
          match={completeMatch}
          isOpen={!!completeMatchId}
          onClose={() => setCompleteMatchId(null)}
          onSubmit={handleCompleteMatch}
          isLoading={completeMatchMutation.isPending}
        />
      )}
      {walkoverMatch && (
        <WalkoverModal
          match={walkoverMatch}
          isOpen={!!walkoverMatchId}
          onClose={() => setWalkoverMatchId(null)}
          onSubmit={handleWalkoverMatch}
          isLoading={walkoverMatchMutation.isPending}
        />
      )}
      {correctScoreMatch && (
        <CorrectScoreModal
          match={correctScoreMatch}
          isOpen={!!correctScoreMatchId}
          onClose={() => setCorrectScoreMatchId(null)}
          onSubmit={handleCorrectScore}
          isLoading={correctScoreMutation.isPending}
        />
      )}
      {seedMatch && (
        <SeedMatchModal
          match={seedMatch}
          isOpen={!!seedMatchId}
          onClose={() => setSeedMatchId(null)}
          onSubmit={handleSeedMatch}
          isLoading={seedMatchMutation.isPending}
          playerPairs={playerPairs}
        />
      )}

      {/* Content */}
      {viewMode === "bracket" ? (
        <div className="bg-secondary rounded-lg border border-default p-4">
          {hasMatches ? (
            <BracketTree
              rounds={bracketRounds}
              onMatchClick={(id) => onMatchClick?.(id)}
              onStartMatch={handleStartMatch}
              onCompleteMatch={(id) => setCompleteMatchId(id)}
              onWalkoverMatch={(id) => setWalkoverMatchId(id)}
              onCorrectScore={(id) => setCorrectScoreMatchId(id)}
              onSeedMatch={(id) => setSeedMatchId(id)}
              onEditMatch={onEditMatch}
            />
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
            onEditMatch={(id) => onEditMatch?.(id)}
            emptyText={hasMatches ? "No matches found." : "No bracket generated yet."}
          />
        </div>
      )}
    </div>
  );
};
