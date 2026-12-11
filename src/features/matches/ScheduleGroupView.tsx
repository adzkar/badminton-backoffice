import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useGetMatches } from "@/services/matches";
import { useGetGroups } from "@/services/groups";
import { useGetPlayerPairs } from "@/services/player-pairs";
import {
  useStartMatch,
  useCompleteMatch,
  useWalkoverMatch,
  useCorrectScore,
  useSeedMatch,
  useUnseedMatchA,
  useUnseedMatchB,
  useResetMatch,
  useClearScheduleMatch,
} from "@/services/matches";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/loadingAnimation/Skeleton";
import { CompleteMatchModal } from "./CompleteMatchModal";
import { WalkoverModal } from "./WalkoverModal";
import { CorrectScoreModal } from "./CorrectScoreModal";
import { SeedMatchModal } from "./SeedMatchModal";
import { ScheduleMatchCard } from "./ScheduleMatchCard";
import type { MatchListItem } from "@/types/matches";

interface ScheduleGroupViewProps {
  phaseId: string;
  tournamentId: string;
  onMatchClick?: (matchId: string) => void;
  onEditMatch?: (matchId: string) => void;
}

export const ScheduleGroupView = (props: ScheduleGroupViewProps) => {
  const { phaseId, tournamentId, onMatchClick, onEditMatch } = props;

  const [completeMatchId, setCompleteMatchId] = useState<string | null>(null);
  const [walkoverMatchId, setWalkoverMatchId] = useState<string | null>(null);
  const [correctScoreMatchId, setCorrectScoreMatchId] = useState<string | null>(null);
  const [seedMatchId, setSeedMatchId] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data: matchesData, isLoading: matchesLoading } = useGetMatches(tournamentId, {
    phase_id: phaseId,
    page: 1,
    page_size: 200,
  });
  const { data: groupsData, isLoading: groupsLoading } = useGetGroups(tournamentId, {
    page: 1,
    page_size: 100,
  });
  const { data: playerPairsData } = useGetPlayerPairs(tournamentId, {
    page: 1,
    page_size: 100,
  });

  const startMatchMutation = useStartMatch(tournamentId);
  const completeMatchMutation = useCompleteMatch(tournamentId);
  const walkoverMatchMutation = useWalkoverMatch(tournamentId);
  const correctScoreMutation = useCorrectScore(tournamentId);
  const seedMatchMutation = useSeedMatch(tournamentId);
  const unseedMatchAMutation = useUnseedMatchA(tournamentId);
  const unseedMatchBMutation = useUnseedMatchB(tournamentId);
  const resetMatchMutation = useResetMatch(tournamentId);
  const clearScheduleMutation = useClearScheduleMatch(tournamentId);

  const matches = matchesData?.data.items ?? [];
  const groups = groupsData?.data.items ?? [];
  const playerPairs = playerPairsData?.data.items ?? [];

  const invalidateMatches = () => {
    queryClient.invalidateQueries({
      queryKey: ["tournaments", tournamentId, "matches", "list"],
    });
  };

  const handleStartMatch = (matchId: string) => {
    startMatchMutation.mutate(matchId, { onSuccess: invalidateMatches });
  };

  const handleCompleteMatch = async (data: {
    winner_id: string;
    winner_score: number;
    loser_score: number;
    shuttles_used?: number;
  }) => {
    try {
      if (!completeMatchId) return;
      await completeMatchMutation.mutateAsync({ id: completeMatchId, data });
      setCompleteMatchId(null);
      invalidateMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleWalkoverMatch = async (data: { winner_id: string; walkover_reason: string }) => {
    try {
      if (!walkoverMatchId) return;
      await walkoverMatchMutation.mutateAsync({ id: walkoverMatchId, data });
      setWalkoverMatchId(null);
      invalidateMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleCorrectScore = async (data: {
    winner_id: string;
    winner_score: number;
    loser_score: number;
    shuttles_used?: number;
  }) => {
    try {
      if (!correctScoreMatchId) return;
      await correctScoreMutation.mutateAsync({ id: correctScoreMatchId, data });
      setCorrectScoreMatchId(null);
      invalidateMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleSeedMatch = async (data: { pair_a_id?: string; pair_b_id?: string }) => {
    try {
      if (!seedMatchId) return;
      await seedMatchMutation.mutateAsync({ id: seedMatchId, data });
      setSeedMatchId(null);
      invalidateMatches();
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  const handleUnseedMatchA = (matchId: string) => {
    unseedMatchAMutation.mutate(matchId, { onSuccess: invalidateMatches });
  };

  const handleUnseedMatchB = (matchId: string) => {
    unseedMatchBMutation.mutate(matchId, { onSuccess: invalidateMatches });
  };

  const handleResetMatch = (matchId: string) => {
    resetMatchMutation.mutate(matchId, { onSuccess: invalidateMatches });
  };

  const handleClearScheduleMatch = (matchId: string) => {
    clearScheduleMutation.mutate(matchId, { onSuccess: invalidateMatches });
  };

  const getMatchById = (id: string): MatchListItem | undefined => matches.find((m) => m.id === id);

  const groupedMatches = useMemo(() => {
    const groupMap: Record<string, MatchListItem[]> = {};
    const ungrouped: MatchListItem[] = [];

    for (const m of matches) {
      const groupId = m.pair_a?.group?.id;
      if (groupId) {
        if (!groupMap[groupId]) groupMap[groupId] = [];
        groupMap[groupId].push(m);
      } else {
        ungrouped.push(m);
      }
    }

    return { groupMap, ungrouped };
  }, [matches]);

  const sortedGroups = useMemo(() => {
    const fromApi = groups.filter((g) => !!groupedMatches.groupMap[g.id]);
    const apiIds = new Set(fromApi.map((g) => g.id));
    const extra = Object.keys(groupedMatches.groupMap)
      .filter((id) => !apiIds.has(id))
      .map((id) => {
        const firstMatch = groupedMatches.groupMap[id][0];
        return { id, name: firstMatch?.pair_a?.group?.name ?? id };
      });
    return [...fromApi, ...extra];
  }, [groups, groupedMatches]);

  const isLoading = matchesLoading || groupsLoading;

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-6 w-32 rounded" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map((__, j) => (
                <Skeleton key={j} className="h-28 rounded-lg" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  const sharedCardProps = {
    onViewDetail: onMatchClick,
    onStartMatch: handleStartMatch,
    onCompleteMatch: (id: string) => setCompleteMatchId(id),
    onWalkoverMatch: (id: string) => setWalkoverMatchId(id),
    onCorrectScore: (id: string) => setCorrectScoreMatchId(id),
    onSeedMatch: (id: string) => setSeedMatchId(id),
    onUnseedMatchA: handleUnseedMatchA,
    onUnseedMatchB: handleUnseedMatchB,
    onResetMatch: handleResetMatch,
    onClearScheduleMatch: handleClearScheduleMatch,
    onEditMatch,
  };

  const completeMatch = completeMatchId ? getMatchById(completeMatchId) : undefined;
  const walkoverMatch = walkoverMatchId ? getMatchById(walkoverMatchId) : undefined;
  const correctScoreMatch = correctScoreMatchId ? getMatchById(correctScoreMatchId) : undefined;
  const seedMatch = seedMatchId ? getMatchById(seedMatchId) : undefined;

  return (
    <>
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

      {sortedGroups.length === 0 && groupedMatches.ungrouped.length === 0 ? (
        <div className="bg-[var(--color-bg-secondary)] rounded-lg border border-[var(--color-border)] p-10 text-center">
          <Icon
            icon="lucide:inbox"
            className="w-10 h-10 mx-auto text-[var(--color-text-muted)] mb-3"
          />
          <p className="text-[var(--color-text-secondary)] text-sm">
            No matches found for this phase.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {sortedGroups.map((group) => {
            const groupMatches = groupedMatches.groupMap[group.id] ?? [];
            return (
              <div key={group.id}>
                <div className="flex items-center gap-2 mb-3">
                  <Icon icon="lucide:layout-grid" className="w-4 h-4 text-[var(--color-accent)]" />
                  <h4 className="font-semibold text-base">{group.name}</h4>
                  <span className="text-xs text-[var(--color-text-tertiary)]">
                    {groupMatches.length} match
                    {groupMatches.length !== 1 ? "es" : ""}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {groupMatches.map((m) => (
                    <ScheduleMatchCard key={m.id} match={m} {...sharedCardProps} />
                  ))}
                </div>
              </div>
            );
          })}

          {groupedMatches.ungrouped.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Icon
                  icon="lucide:help-circle"
                  className="w-4 h-4 text-[var(--color-text-tertiary)]"
                />
                <h4 className="font-semibold text-base text-[var(--color-text-secondary)]">
                  No Group
                </h4>
                <span className="text-xs text-[var(--color-text-tertiary)]">
                  {groupedMatches.ungrouped.length} match
                  {groupedMatches.ungrouped.length !== 1 ? "es" : ""}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {groupedMatches.ungrouped.map((m) => (
                  <ScheduleMatchCard key={m.id} match={m} {...sharedCardProps} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};
