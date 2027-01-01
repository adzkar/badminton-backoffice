import type { GenerateBracketRound } from "@/types/matches";

/** Editable Generate Bracket setup: the rounds to create and direct runner-up spots. */
export interface BracketSetup {
  rounds: GenerateBracketRound[];
  runnerUpSlots: number;
}

/** A recommended setup plus the total bracket size used to explain it. */
export interface BracketRecommendation extends BracketSetup {
  bracketSize: number;
}

/**
 * Recommend rounds and runner-up spots for the active group count.
 *
 * The bracket size is the smallest power of two greater than the group count, so it leaves
 * at least one runner-up spot even when the group count is already a power of two. `roundName`
 * receives the number of pairs in each round so the caller can localize the saved round names.
 * Returns `undefined` when `groupCount` is not a positive safe integer.
 */
export function recommendBracket(
  groupCount: number,
  roundName: (pairCount: number) => string,
): BracketRecommendation | undefined {
  if (!Number.isSafeInteger(groupCount) || groupCount < 1) return undefined;

  let bracketSize = 2;
  while (bracketSize <= groupCount) bracketSize *= 2;

  const rounds: GenerateBracketRound[] = [];
  for (let matchCount = bracketSize / 2; matchCount >= 1; matchCount /= 2) {
    rounds.push({
      name: roundName(matchCount * 2),
      sequence: rounds.length + 1,
      match_count: matchCount,
      points_to_win: 30,
    });
  }

  return { rounds, runnerUpSlots: bracketSize - groupCount, bracketSize };
}
