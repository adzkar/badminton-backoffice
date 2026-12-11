import { useSyncExternalStore } from "react";
import { TOURNAMENT_CHANGE_EVENT } from "@/constants/tournament";
import { storage, StorageKey } from "@/utils/storage";

function subscribe(onChange: () => void): () => void {
  window.addEventListener(TOURNAMENT_CHANGE_EVENT, onChange);
  return () => window.removeEventListener(TOURNAMENT_CHANGE_EVENT, onChange);
}

const getSnapshot = (): string => storage.get(StorageKey.ActiveTournamentId) ?? "";

/**
 * Reactive active tournament id (cookie `StorageKey.ActiveTournamentId`).
 *
 * Use it instead of `storage.get(StorageKey.ActiveTournamentId)` in any component that is
 * tournament-scoped, so the component re-renders when the tournament is switched.
 * Returns `""` when none is selected. Pitfall: whoever writes the cookie must dispatch
 * `TOURNAMENT_CHANGE_EVENT` afterwards (the header and select dialog already do).
 *
 * @example
 * const tournamentId = useActiveTournament();
 */
export function useActiveTournament(): string {
  return useSyncExternalStore(subscribe, getSnapshot);
}
