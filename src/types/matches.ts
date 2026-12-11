/** Match status. `created` is a legacy value older rows may still carry. */
export type MatchStatus = "created" | "pending" | "ongoing" | "completed" | "walkover";

/**
 * Nested match shape returned by the list and detail reads (API `MatchDto`).
 * Bracket placeholders have no pairs yet, and unscheduled matches have no court.
 */
export interface MatchListItem {
  id: string;
  tournament_id: string;
  round_id: {
    id: string;
    name: string;
  };
  pair_a: MatchPair | null;
  pair_b: MatchPair | null;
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
  points_to_win: number | null;
  shuttles_used: number | null;
  scheduled_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  status: MatchStatus;
  walkover_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface MatchPlayer {
  id: string;
  name: string;
  community: {
    id: string;
    name: string;
  } | null;
}

export interface MatchPair {
  id: string;
  player_1: MatchPlayer | null;
  player_2: MatchPlayer | null;
  group: {
    id: string;
    name: string;
  } | null;
}

/** Detail read (`GET /matches/{id}`): same nested shape as a list item. */
export type MatchDetail = MatchListItem;

/**
 * Flat match row returned by every save action (create, update, seed, unseed,
 * start, complete, walkover, reset, clear-schedule; API `MatchListDto`).
 * Unlike the reads it carries ids only, with no nested pairs, round or court.
 */
export interface MatchRecord {
  id: string;
  tournament_id: string;
  round_id: string;
  pair_a_id: string | null;
  pair_b_id: string | null;
  winner_id: string | null;
  loser_id: string | null;
  winner_score: number | null;
  loser_score: number | null;
  next_match_id: string | null;
  next_match_slot: string | null;
  court_id: string | null;
  points_to_win: number | null;
  shuttles_used: number | null;
  scheduled_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  status: MatchStatus;
  walkover_reason: string | null;
  player_a_id: string | null;
  player_a2_id: string | null;
  player_b_id: string | null;
  player_b2_id: string | null;
  community_a_id: string | null;
  community_b_id: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Correct-score response (API `CorrectedMatchDto`). `manual_prize_review_required`
 * is true when a terminal downstream match was reset or the corrected match has
 * no next match, so prize payouts need a manual check.
 */
export interface CorrectedMatch extends MatchRecord {
  manual_prize_review_required: boolean;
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
  /** Omitted keeps the stored value (unlike complete, which writes `null`). */
  shuttles_used?: number;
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
  /** Fetch every page (100 per request) and ignore `page`/`page_size`. */
  all?: boolean;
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
