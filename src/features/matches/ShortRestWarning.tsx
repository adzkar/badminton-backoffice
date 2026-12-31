import { Chip } from "@/components/chip/Chip";
import { LoadError } from "@/components/loadError/LoadError";
import { RECOMMENDED_REST_MINUTES } from "@/constants/matchRest";
import { useGetMatches } from "@/services/matches";
import type { MatchListItem } from "@/types/matches";
import { intlFormatDateWithTime } from "@/utils/date";
import { formatPairLabel } from "@/utils/pair";
import { findShortRests, REST_MATCHES_QUERY, type RestMatch } from "./matchRest";

type AdjacentMatch = RestMatch & Partial<Pick<MatchListItem, "court">>;

interface ShortRestWarningProps {
  tournamentId: string;
  /** The match as the form would save it, with the proposed `scheduled_at`. */
  match: RestMatch;
}

const describeMatch = (match: AdjacentMatch) => {
  const startsAt = match.started_at ?? match.scheduled_at;
  const details = [
    startsAt && intlFormatDateWithTime(new Date(startsAt), "en"),
    match.court?.name,
  ].filter(Boolean);
  return `${formatPairLabel(match.pair_a)} vs ${formatPairLabel(match.pair_b)} (${details.join(", ")})`;
};

/**
 * Advisory warning in the match forms: which players get less than the recommended rest before
 * or after the proposed time, next to which match. It never blocks saving.
 *
 * Loads every match of the tournament once per form (no polling) and replaces the saved version
 * of `match` with the proposed one, so a match is never compared with itself. While loading or
 * after a failed load it says rest is not checked, instead of looking like the rest is fine.
 *
 * Renders nothing until the match has a time and a pair, or once it has started, since the
 * scheduled time no longer decides the rest.
 *
 * @example
 * <ShortRestWarning tournamentId={tournamentId} match={{ ...match, scheduled_at: proposed }} />
 */
export const ShortRestWarning = ({ tournamentId, match }: ShortRestWarningProps) => {
  const matchesQuery = useGetMatches(tournamentId, REST_MATCHES_QUERY);
  const savedMatches = matchesQuery.data?.data.items;

  const others: AdjacentMatch[] = (savedMatches ?? []).filter((m) => m.id !== match.id);
  const shortRests = findShortRests([...others, match], matchesQuery.dataUpdatedAt).filter(
    (rest) => rest.previous.id === match.id || rest.next.id === match.id,
  );

  if (!match.scheduled_at || match.started_at || (!match.pair_a && !match.pair_b)) return null;

  return (
    <div className="flex flex-col gap-3">
      {matchesQuery.isError && (
        <LoadError
          message={
            savedMatches
              ? "Could not refresh rest times, so they may be out of date. You can still save."
              : "Could not check rest times. You can still save."
          }
          isRetrying={matchesQuery.isFetching}
          onRetry={() => void matchesQuery.refetch()}
        />
      )}
      <div role="status" className="text-sm">
        {matchesQuery.isLoading && <p className="text-secondary">Checking rest times...</p>}
        {savedMatches && shortRests.length > 0 && (
          <div className="flex flex-col gap-2 rounded-lg border border-default bg-secondary px-4 py-3">
            <Chip color="warning" size="sm" className="self-start">
              Short rest
            </Chip>
            <ul className="space-y-1">
              {shortRests.map(({ player, previous, next, restMinutes, isEstimated }) => {
                const isBefore = next.id === match.id;
                return (
                  <li key={`${player.id}-${previous.id}-${next.id}`} className="wrap-anywhere">
                    <span className="font-semibold">{player.name}</span>: {restMinutes} min rest
                    {isEstimated && " (estimated)"} {isBefore ? "after" : "before"}{" "}
                    {describeMatch(isBefore ? previous : next)}
                  </li>
                );
              })}
            </ul>
            <p className="text-xs text-secondary">
              Recommended rest is {RECOMMENDED_REST_MINUTES} minutes. You can still save.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
