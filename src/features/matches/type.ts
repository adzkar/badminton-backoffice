import type { MatchListItem, MatchStatus } from "@/types/matches";

export interface MatchDataSource extends MatchListItem {
  key: string;
}

export interface PhaseDataSource {
  key: string;
  id: string;
  tournament_id: string;
  phase_type: "group" | "knockout" | "playoff";
  name: string;
  sequence: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export const MATCH_STATUS_CONFIG: Record<
  MatchStatus,
  {
    label: string;
    color: "info" | "success" | "warning" | "error" | "neutral";
  }
> = {
  pending: { label: "Pending", color: "neutral" },
  ongoing: { label: "Ongoing", color: "warning" },
  completed: { label: "Completed", color: "success" },
  walkover: { label: "Walkover", color: "error" },
};

export interface BracketMatchData {
  id: string;
  next_match_id: string | null;
  next_match_slot: string | null;
  pair_a?: {
    id: string;
    player_1: {
      id: string;
      name: string;
      community: { id: string; name: string };
    };
    player_2: {
      id: string;
      name: string;
      community: { id: string; name: string };
    };
  };
  pair_b?: {
    id: string;
    player_1: {
      id: string;
      name: string;
      community: { id: string; name: string };
    };
    player_2: {
      id: string;
      name: string;
      community: { id: string; name: string };
    };
  };
  winner_id?: string | null;
  winner_score?: number | null;
  loser_score?: number | null;
  status?: MatchStatus;
  scheduled_at?: string | null;
  court?: { id: string; name: string } | null;
}

export interface BracketRoundData {
  id: string;
  name: string;
  sequence: number;
  matches: BracketMatchData[];
}

export interface GenerateBracketRound {
  name: string;
  sequence: number;
  match_count: number;
  points_to_win: number;
}

export type PhaseViewProps = {
  phaseId: string;
  tournamentId: string;
  onMatchClick?: (matchId: string) => void;
  onEditMatch?: (matchId: string) => void;
  onGenerateBracket?: (
    rounds: GenerateBracketRound[],
    secondPlaceSlots: number,
    includeThirdPlaceMatch: boolean,
  ) => void;
  isGenerating?: boolean;
};
