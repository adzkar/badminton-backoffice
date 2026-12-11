export type SecondPlaceAdvancement = "direct_knockout" | "playoff" | "eliminated";

export interface SecondPlacePlayer {
  id: string;
  name: string;
  community: string;
}

export interface SecondPlaceRanking {
  id: string;
  tournament_id: string;
  pair_id: string;
  group_id: string;
  group_name: string;
  /** `null` until rankings are generated, and again after a score correction resets them. */
  rank: number | null;
  /** `null` together with `rank`; regenerate the rankings to fill it. */
  advancement: SecondPlaceAdvancement | null;
  player1: SecondPlacePlayer;
  player2: SecondPlacePlayer;
  updated_at: string;
}
