export type PhaseType = "group" | "knockout" | "playoff";

export interface Phase {
  id: string;
  tournament_id: string;
  phase_type: PhaseType;
  name: string;
  sequence: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreatePhaseRequest {
  phase_type: PhaseType;
  name: string;
  sequence: number;
}

export interface UpdatePhaseRequest {
  phase_type?: PhaseType;
  name?: string;
  sequence?: number;
  second_place_slots?: number;
}

export interface ListPhasesQuery {
  page?: number;
  page_size?: number;
  search?: string;
}
