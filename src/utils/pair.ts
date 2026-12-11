/**
 * Minimal pair shape needed to format a compact player-name label.
 */
export interface PairLabelShape {
  player_1?: { name?: string | null } | null;
  player_2?: { name?: string | null } | null;
}

/**
 * Format a pair as `Player 1 / Player 2` for compact match labels.
 * A missing pair renders as `TBD`; missing player names render as `playerFallback`.
 */
export function formatPairLabel(
  pair: PairLabelShape | null | undefined,
  playerFallback = "TBD",
): string {
  if (!pair) return "TBD";
  return `${pair.player_1?.name ?? playerFallback} / ${pair.player_2?.name ?? playerFallback}`;
}
