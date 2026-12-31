import { useGetCommunities } from "@/services/communities";
import { useGetCourts } from "@/services/courts";
import { useGetGroups } from "@/services/groups";
import { useGetPhases } from "@/services/phases";
import { useGetPlayerPairs } from "@/services/player-pairs";
import { useGetPlayers } from "@/services/players";

export type SetupStepId = "tournament" | "courts" | "players" | "pairs" | "phases" | "groups";

export interface SetupStep {
  id: SetupStepId;
  /** List total; `undefined` while loading, when the request failed, or for `tournament`. */
  count: number | undefined;
  /** `undefined` means unknown. A failed count is never treated as zero. */
  done: boolean | undefined;
  isLoading: boolean;
}

const COUNT_QUERY = { page: 1, page_size: 1 };

/**
 * Setup progress of one tournament, in setup order, from the list endpoints' `total`
 * (`page_size=1`, not polled). Pass `""` to skip the requests.
 *
 * `next` is the first incomplete step, and is left unset when an earlier step is unknown.
 * `doneCount` is unset while any step is unknown. Rounds are listed per phase, so only
 * phases are counted. `communities` is extra detail for the players step, not a step.
 */
export function useSetupProgress(tournamentId: string) {
  const courts = useGetCourts(tournamentId, COUNT_QUERY);
  const communities = useGetCommunities(tournamentId, COUNT_QUERY);
  const players = useGetPlayers(tournamentId, COUNT_QUERY);
  const pairs = useGetPlayerPairs(tournamentId, COUNT_QUERY);
  const phases = useGetPhases(tournamentId, COUNT_QUERY);
  const groups = useGetGroups(tournamentId, COUNT_QUERY);

  const fromList = (
    id: SetupStepId,
    query: { data?: { data: { total: number } }; isLoading: boolean },
  ): SetupStep => {
    const count = query.data?.data.total;
    return {
      id,
      count,
      done: count === undefined ? undefined : count > 0,
      isLoading: query.isLoading,
    };
  };

  const steps: SetupStep[] = [
    { id: "tournament", count: undefined, done: !!tournamentId, isLoading: false },
    fromList("courts", courts),
    fromList("players", players),
    fromList("pairs", pairs),
    fromList("phases", phases),
    fromList("groups", groups),
  ];

  const firstOpen = steps.find((step) => step.done !== true);

  return {
    steps,
    communities: communities.data?.data.total,
    next: firstOpen?.done === false ? firstOpen.id : undefined,
    doneCount: steps.some((step) => step.done === undefined)
      ? undefined
      : steps.filter((step) => step.done).length,
  };
}
