import { LoadError } from "@/components/loadError/LoadError";
import { useMemo } from "react";
import { Icon } from "@iconify/react";
import { useGetMatches } from "@/services/matches";
import { useGetGroups } from "@/services/groups";
import { Skeleton } from "@/components/loadingAnimation/Skeleton";
import { ScheduleMatchCard } from "./ScheduleMatchCard";
import { useMatchActions } from "./useMatchActions";
import type { MatchListItem } from "@/types/matches";
import { useMessages } from "@/i18n/locale";
import { schedule } from "@/i18n/messages/schedule";
import { matchesPage } from "@/i18n/messages/matchesPage";

interface ScheduleGroupViewProps {
  phaseId: string;
  tournamentId: string;
  onMatchClick?: (matchId: string) => void;
  onEditMatch?: (matchId: string) => void;
  /** Short rest text by match id, from `getShortRestLabels`. */
  shortRestLabels?: ReadonlyMap<string, string>;
}

export const ScheduleGroupView = (props: ScheduleGroupViewProps) => {
  const { phaseId, tournamentId, onMatchClick, onEditMatch, shortRestLabels } = props;

  const matchesQuery = useGetMatches(
    tournamentId,
    { phase_id: phaseId, all: true },
    { live: true },
  );
  const groupsQuery = useGetGroups(tournamentId, {
    all: true,
  });

  const matches = matchesQuery.data?.data.items ?? [];
  const groups = groupsQuery.data?.data.items ?? [];
  const { cardActions, modals } = useMatchActions({ tournamentId, matches });
  const t = useMessages(schedule);
  const loadMatchesFailed = useMessages(matchesPage).bracket.loadMatchesFailed;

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

  if (matchesQuery.isLoadingError || groupsQuery.isLoadingError) {
    return (
      <div className="space-y-3">
        {matchesQuery.isLoadingError && (
          <LoadError
            message={loadMatchesFailed}
            isRetrying={matchesQuery.isFetching}
            onRetry={() => void matchesQuery.refetch()}
          />
        )}
        {groupsQuery.isLoadingError && (
          <LoadError
            message={t.loadGroupsFailed}
            isRetrying={groupsQuery.isFetching}
            onRetry={() => void groupsQuery.refetch()}
          />
        )}
      </div>
    );
  }

  if (matchesQuery.isLoading || matchesQuery.isPlaceholderData || groupsQuery.isLoading) {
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
    ...cardActions,
    onEditMatch,
  };

  return (
    <>
      {modals}

      {sortedGroups.length === 0 && groupedMatches.ungrouped.length === 0 ? (
        <div className="bg-[var(--color-bg-secondary)] rounded-lg border border-[var(--color-border)] p-10 text-center">
          <Icon
            icon="lucide:inbox"
            className="w-10 h-10 mx-auto text-[var(--color-text-muted)] mb-3"
          />
          <p className="text-[var(--color-text-secondary)] text-sm">{t.noPhaseMatches}</p>
        </div>
      ) : (
        <div className="space-y-8">
          {sortedGroups.map((group) => {
            const groupMatches = groupedMatches.groupMap[group.id] ?? [];
            return (
              <div key={group.id}>
                <div className="flex items-center gap-2 mb-3">
                  <Icon icon="lucide:layout-grid" className="w-4 h-4 text-[var(--color-accent)]" />
                  <h4 className="min-w-0 font-semibold text-base wrap-anywhere">{group.name}</h4>
                  <span className="text-xs text-[var(--color-text-tertiary)]">
                    {t.matchCount(groupMatches.length)}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {groupMatches.map((m) => (
                    <ScheduleMatchCard
                      key={m.id}
                      match={m}
                      shortRest={shortRestLabels?.get(m.id)}
                      {...sharedCardProps}
                    />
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
                  {t.noGroup}
                </h4>
                <span className="text-xs text-[var(--color-text-tertiary)]">
                  {t.matchCount(groupedMatches.ungrouped.length)}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {groupedMatches.ungrouped.map((m) => (
                  <ScheduleMatchCard
                    key={m.id}
                    match={m}
                    shortRest={shortRestLabels?.get(m.id)}
                    {...sharedCardProps}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};
