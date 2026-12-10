import { Fragment, useMemo } from "react";
import { Icon } from "@iconify/react";
import { useGetMatches } from "@/services/matches";
import { useGetCourts } from "@/services/courts";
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
import { useState } from "react";

interface ScheduleCourtViewProps {
  phaseId: string;
  tournamentId: string;
  onMatchClick?: (matchId: string) => void;
  onEditMatch?: (matchId: string) => void;
}

const SLOT_HEIGHT_PX = 80;

function slotKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}-${date.getMinutes()}`;
}

function formatSlotLabel(date: Date): string {
  return date.toLocaleTimeString("en", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export const ScheduleCourtView = (props: ScheduleCourtViewProps) => {
  const { phaseId, tournamentId, onMatchClick, onEditMatch } = props;

  const [completeMatchId, setCompleteMatchId] = useState<string | null>(null);
  const [walkoverMatchId, setWalkoverMatchId] = useState<string | null>(null);
  const [correctScoreMatchId, setCorrectScoreMatchId] = useState<string | null>(null);
  const [seedMatchId, setSeedMatchId] = useState<string | null>(null);

  const unseedMatchAMutation = useUnseedMatchA(tournamentId);
  const unseedMatchBMutation = useUnseedMatchB(tournamentId);
  const resetMatchMutation = useResetMatch(tournamentId);
  const clearScheduleMutation = useClearScheduleMatch(tournamentId);

  const queryClient = useQueryClient();

  const { data: matchesData, isLoading: matchesLoading } = useGetMatches(tournamentId, {
    phase_id: phaseId,
    page: 1,
    page_size: 200,
  });
  const { data: courtsData, isLoading: courtsLoading } = useGetCourts(tournamentId, {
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

  const matches = matchesData?.data.items ?? [];
  const courts = courtsData?.data.items ?? [];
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

  const { scheduledMatches, unscheduledMatches } = useMemo(() => {
    const scheduled: MatchListItem[] = [];
    const unscheduled: MatchListItem[] = [];
    for (const m of matches) {
      if (m.scheduled_at && m.court) {
        scheduled.push(m);
      } else {
        unscheduled.push(m);
      }
    }
    return { scheduledMatches: scheduled, unscheduledMatches: unscheduled };
  }, [matches]);

  const { slots, courtIds, courtMap, slotMatchMap } = useMemo(() => {
    if (scheduledMatches.length === 0) {
      return { slots: [], courtIds: [], courtMap: {}, slotMatchMap: {} };
    }

    const uniqueTimes = Array.from(
      new Set(scheduledMatches.map((m) => new Date(m.scheduled_at!).getTime())),
    ).sort((a, b) => a - b);

    const allSlots: Date[] = uniqueTimes.map((t) => new Date(t));

    const usedCourtIds = Array.from(new Set(scheduledMatches.map((m) => m.court!.id)));
    const allCourtIds = courts.map((c) => c.id);
    const sortedCourtIds = allCourtIds.filter((id) => usedCourtIds.includes(id));
    usedCourtIds.forEach((id) => {
      if (!sortedCourtIds.includes(id)) sortedCourtIds.push(id);
    });

    const cMap: Record<string, string> = {};
    for (const c of courts) {
      cMap[c.id] = c.name;
    }
    for (const m of scheduledMatches) {
      if (m.court && !cMap[m.court.id]) {
        cMap[m.court.id] = m.court.name;
      }
    }

    const smMap: Record<string, Record<string, MatchListItem[]>> = {};
    for (const m of scheduledMatches) {
      const sk = slotKey(new Date(m.scheduled_at!));
      const courtId = m.court!.id;
      if (!smMap[sk]) smMap[sk] = {};
      if (!smMap[sk][courtId]) smMap[sk][courtId] = [];
      smMap[sk][courtId].push(m);
    }

    return {
      slots: allSlots,
      courtIds: sortedCourtIds,
      courtMap: cMap,
      slotMatchMap: smMap,
    };
  }, [scheduledMatches, courts]);

  const isLoading = matchesLoading || courtsLoading;

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  const completeMatch = completeMatchId ? getMatchById(completeMatchId) : undefined;
  const walkoverMatch = walkoverMatchId ? getMatchById(walkoverMatchId) : undefined;
  const correctScoreMatch = correctScoreMatchId ? getMatchById(correctScoreMatchId) : undefined;
  const seedMatch = seedMatchId ? getMatchById(seedMatchId) : undefined;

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

      {/* Calendar Grid */}
      {slots.length > 0 && courtIds.length > 0 ? (
        <div className="overflow-x-auto">
          <div
            className="grid"
            style={{
              gridTemplateColumns: `5rem repeat(${courtIds.length}, minmax(180px, 1fr))`,
              minWidth: `${5 + courtIds.length * 180}px`,
            }}
          >
            {/* Header row */}
            <div className="sticky top-0 z-10 bg-[var(--color-bg-primary)] border-b border-r border-[var(--color-border)] px-2 py-2 text-xs font-medium text-[var(--color-text-tertiary)] uppercase tracking-wide">
              Time
            </div>
            {courtIds.map((courtId) => (
              <div
                key={courtId}
                className="sticky top-0 z-10 bg-[var(--color-bg-primary)] border-b border-r border-[var(--color-border)] px-3 py-2 text-sm font-semibold text-center"
              >
                {courtMap[courtId] ?? courtId}
              </div>
            ))}

            {/* Time slot rows */}
            {slots.map((slot) => {
              const sk = slotKey(slot);
              const slotMatches = slotMatchMap[sk] ?? {};

              return (
                <Fragment key={`time-${sk}`}>
                  <div
                    className="border-b border-r border-[var(--color-border)] px-2 py-2 text-xs text-[var(--color-text-tertiary)] flex items-start"
                    style={{ minHeight: `${SLOT_HEIGHT_PX}px` }}
                  >
                    {formatSlotLabel(slot)}
                  </div>
                  {courtIds.map((courtId) => {
                    const cellMatches = slotMatches[courtId] ?? [];
                    return (
                      <div
                        key={`cell-${sk}-${courtId}`}
                        className="border-b border-r border-[var(--color-border)] p-1.5 flex flex-col gap-1"
                        style={{ minHeight: `${SLOT_HEIGHT_PX}px` }}
                      >
                        {cellMatches.map((m) => (
                          <ScheduleMatchCard key={m.id} match={m} compact {...sharedCardProps} />
                        ))}
                      </div>
                    );
                  })}
                </Fragment>
              );
            })}
          </div>
        </div>
      ) : (
        !isLoading &&
        scheduledMatches.length === 0 && (
          <div className="bg-[var(--color-bg-secondary)] rounded-lg border border-[var(--color-border)] p-10 text-center">
            <Icon
              icon="lucide:calendar-x"
              className="w-10 h-10 mx-auto text-[var(--color-text-muted)] mb-3"
            />
            <p className="text-[var(--color-text-secondary)] text-sm">
              No scheduled matches with court assignments yet.
            </p>
          </div>
        )
      )}

      {/* Unscheduled section */}
      {unscheduledMatches.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-[var(--color-text-secondary)] mb-3 flex items-center gap-2">
            <Icon icon="lucide:clock" className="w-4 h-4" />
            Unscheduled / No Court ({unscheduledMatches.length})
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {unscheduledMatches.map((m) => (
              <ScheduleMatchCard key={m.id} match={m} {...sharedCardProps} />
            ))}
          </div>
        </div>
      )}
    </>
  );
};
