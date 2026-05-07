export type MatchStatus = "scheduled" | "in_progress" | "completed" | "walkover";

export interface MatchListItem {
  id: string;
  tournament_id: string;
  round_id: string;
  pair_a_id: string;
  pair_b_id: string;
  winner_id: string | null;
  loser_id: string | null;
  winner_score: number | null;
  loser_score: number | null;
  next_match_id: string | null;
  next_match_slot: string | null;
  court_id: string | null;
  points_to_win: number;
  shuttles_used: number;
  scheduled_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  status: MatchStatus;
  walkover_reason: string | null;
  player_a_id: string;
  player_a2_id: string | null;
  player_b_id: string;
  player_b2_id: string | null;
  community_a_id: string;
  community_b_id: string;
  created_at: string;
  updated_at: string;
}

export interface MatchPair {
  id: string;
  player_1: {
    id: string;
    name: string;
    community: {
      id: string;
      name: string;
    };
  };
  player_2: {
    id: string;
    name: string;
    community: {
      id: string;
      name: string;
    };
  };
  group: {
    id: string;
    name: string;
  };
}

export interface MatchDetail {
  id: string;
  tournament_id: string;
  round_id: {
    id: string;
    name: string;
  };
  pair_a: MatchPair;
  pair_b: MatchPair;
  winner_id: string | null;
  loser_id: string | null;
  winner_score: number | null;
  loser_score: number | null;
  next_match_id: string | null;
  next_match_slot: string | null;
  court: {
    id: string;
    name: string;
  } | null;
  points_to_win: number;
  shuttles_used: number;
  scheduled_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  status: MatchStatus;
  walkover_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateMatchRequest {
  round_id: string;
  next_match_id?: string;
  next_match_slot?: string;
  pair_a_id?: string;
  pair_b_id?: string;
  court_id?: string;
  points_to_win?: number;
  scheduled_at?: string;
  shuttles_used?: number;
}

export interface UpdateMatchRequest {
  court_id?: string;
  scheduled_at?: string;
  points_to_win?: number;
  shuttles_used?: number;
}

export interface SeedMatchRequest {
  pair_a_id?: string;
  pair_b_id?: string;
}

export interface CompleteMatchRequest {
  winner_id: string;
  winner_score: number;
  loser_score: number;
  shuttles_used?: number;
}

export interface WalkoverMatchRequest {
  winner_id: string;
  walkover_reason: string;
}

export interface CorrectScoreRequest {
  winner_id: string;
  winner_score: number;
  loser_score: number;
  shuttles_used?: number;
}

export interface GenerateBracketRound {
  name: string;
  sequence: number;
  match_count: number;
  points_to_win: number;
}

export interface GenerateBracketRequest {
  phase_id: string;
  rounds: GenerateBracketRound[];
  second_place_slots: number;
  include_third_place_match: boolean;
}

export interface BracketMatch {
  id: string;
  next_match_id: string | null;
  next_match_slot: string | null;
}

export interface BracketRound {
  id: string;
  name: string;
  sequence: number;
  matches: BracketMatch[];
}

export interface GeneratedBracket {
  phase_id: string;
  rounds_created: number;
  matches_created: number;
  rounds: BracketRound[];
}

export interface ListMatchesQuery {
  page?: number;
  page_size?: number;
  phase_id?: string;
  round_id?: string;
  status?: string;
  court_id?: string;
  pair_id?: string;
  player_id?: string;
  community_id?: string;
  date?: string;
}
