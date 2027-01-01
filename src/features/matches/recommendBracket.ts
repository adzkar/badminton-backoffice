import type { GenerateBracketRound } from "@/types/matches";

export interface BracketSetup {
  rounds: GenerateBracketRound[];
  runnerUpSlots: number;
}

/** Leave at least one runner-up spot, even when the group count is already a power of two. */
export function recommendBracket(groupCount: number, roundName: (pairCount: number) => string) {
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
