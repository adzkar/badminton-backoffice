export interface SecondPlaceRanking {
  id: string;
  tournament_id: string;
  pair_id: string;
  group_id: string;
  rank: number;
  advancement: string | null;
  updated_at: string;
}
