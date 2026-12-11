export interface GroupStanding {
  id: string;
  group_id: string;
  pair_id: string;
  matches_played: number;
  wins: number;
  losses: number;
  pf: number;
  pa: number;
  pd: number;
  position: number | null;
  tiebreak_method: string | null;
  updated_at: string;
}

export interface AllGroupStandings {
  group_id: string;
  group_name: string;
  standings: GroupStanding[];
}
