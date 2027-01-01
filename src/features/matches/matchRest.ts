import { ESTIMATED_MATCH_MINUTES, RECOMMENDED_REST_MINUTES } from "@/constants/matchRest";
import type { ListMatchesQuery, MatchListItem } from "@/types/matches";

/** Rest is checked across the whole tournament, not only the phase on screen. */
export const REST_MATCHES_QUERY: ListMatchesQuery = { all: true };

/** The match fields the rest check needs, so an unsaved match can be checked too. */
export type RestMatch = Pick<
  MatchListItem,
  "id" | "pair_a" | "pair_b" | "scheduled_at" | "started_at" | "completed_at" | "status"
>;

/** Localized card text for one side of a short gap. */
export interface ShortRestText {
  cardBefore: (name: string, minutes: number, isEstimated: boolean) => string;
  cardAfter: (name: string, minutes: number, isEstimated: boolean) => string;
}

export interface ShortRest<T extends RestMatch = RestMatch> {
  player: { id: string; name: string };
  previous: T;
  next: T;
  /** Whole minutes between the two matches; `0` when they touch or overlap. */
  restMinutes: number;
  /** True when the end of `previous` is a guess because it has no `completed_at`. */
  isEstimated: boolean;
}

interface TimedMatch<T> {
  match: T;
  start: number;
  end: number;
  isStarted: boolean;
  isEstimated: boolean;
}

const MINUTE_MS = 60_000;

const isFinished = (match: RestMatch) =>
  match.status === "completed" || match.status === "walkover";

const toTimedMatch = <T extends RestMatch>(match: T, now: number): TimedMatch<T> | null => {
  // A walkover that never started: nobody played, so it needs no rest.
  if (match.status === "walkover" && !match.started_at) return null;

  const startedOrScheduledAt = match.started_at ?? match.scheduled_at;
  if (!startedOrScheduledAt) return null;

  const rawStart = new Date(startedOrScheduledAt).getTime();
  const isStarted = !!match.started_at || isFinished(match);
  if (match.completed_at) {
    const end = new Date(match.completed_at).getTime();
    return { match, start: rawStart, end, isStarted, isEstimated: false };
  }

  // An unstarted match whose schedule has passed cannot still start then; now is its earliest start.
  const start = isStarted ? rawStart : Math.max(rawStart, now);
  const estimatedEnd = start + ESTIMATED_MATCH_MINUTES * MINUTE_MS;
  // An ongoing match past its estimate has not ended yet.
  const end = match.status === "ongoing" ? Math.max(estimatedEnd, now) : estimatedEnd;
  return { match, start, end, isStarted, isEstimated: true };
};

const getPlayers = (match: RestMatch) => {
  const players = new Map<string, string>();
  for (const pair of [match.pair_a, match.pair_b])
    for (const player of [pair?.player_1, pair?.player_2])
      if (player) players.set(player.id, player.name);
  return players;
};

/**
 * Find gaps shorter than `RECOMMENDED_REST_MINUTES` between each player's consecutive matches,
 * by player id, so courts, phases and doubles partners do not matter. Pass every match of the
 * tournament.
 *
 * - Start is `started_at`, else `scheduled_at`; matches with neither are skipped. An unstarted
 *   match whose schedule has passed uses `now` as its earliest effective start.
 * - End is `completed_at`, else start + `ESTIMATED_MATCH_MINUTES` (at least `now` while ongoing).
 * - Walkovers that never started are skipped; one that did ends at `completed_at`.
 * - A gap counts only until its later match starts. Each unstarted match is compared with the
 *   earlier match with the latest effective end, so overlapping or overdue matches cannot hide
 *   the tightest constraint.
 *
 * `now` is a parameter to keep this pure; pass the query's `dataUpdatedAt`.
 */
export function findShortRests<T extends RestMatch>(matches: T[], now: number): ShortRest<T>[] {
  const byPlayer = new Map<string, { name: string; items: TimedMatch<T>[] }>();
  for (const match of matches) {
    const timed = toTimedMatch(match, now);
    if (!timed) continue;
    for (const [id, name] of getPlayers(match)) {
      const entry = byPlayer.get(id) ?? { name, items: [] };
      entry.items.push(timed);
      byPlayer.set(id, entry);
    }
  }

  const shortRests: ShortRest<T>[] = [];
  for (const [id, { name, items }] of byPlayer) {
    items.sort(
      (a, b) =>
        a.start - b.start ||
        Number(b.isStarted) - Number(a.isStarted) ||
        a.match.id.localeCompare(b.match.id),
    );
    let latestEndItem: TimedMatch<T> | null = null;
    for (const next of items) {
      if (!next.isStarted && latestEndItem) {
        const restMs = Math.max(0, next.start - latestEndItem.end);
        if (restMs < RECOMMENDED_REST_MINUTES * MINUTE_MS) {
          shortRests.push({
            player: { id, name },
            previous: latestEndItem.match,
            next: next.match,
            restMinutes: Math.floor(restMs / MINUTE_MS),
            isEstimated: latestEndItem.isEstimated,
          });
        }
      }
      if (!latestEndItem || next.end > latestEndItem.end) latestEndItem = next;
    }
  }
  return shortRests;
}

/**
 * Card text per match id, e.g. `Adi: 0 min before (estimated)`. Values are plain strings so an
 * unchanged label keeps the memoized `ScheduleMatchCard` from re-rendering on each poll.
 * Finished matches get no label: nothing about them can be rescheduled.
 */
export function getShortRestLabels(
  matches: RestMatch[],
  now: number,
  text: ShortRestText,
): Map<string, string> {
  const labels = new Map<string, string>();
  const add = (match: RestMatch, text: string) => {
    if (isFinished(match)) return;
    const current = labels.get(match.id);
    labels.set(match.id, current ? `${current}; ${text}` : text);
  };
  for (const rest of findShortRests(matches, now)) {
    const { player, restMinutes, isEstimated } = rest;
    add(rest.next, text.cardBefore(player.name, restMinutes, isEstimated));
    add(rest.previous, text.cardAfter(player.name, restMinutes, isEstimated));
  }
  return labels;
}
