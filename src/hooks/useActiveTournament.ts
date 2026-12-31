import { useSyncExternalStore } from "react";
import { TOURNAMENT_CHANGE_EVENT } from "@/constants/tournament";
import { storage, StorageKey } from "@/utils/storage";

function subscribe(onChange: () => void): () => void {
  window.addEventListener(TOURNAMENT_CHANGE_EVENT, onChange);
  return () => window.removeEventListener(TOURNAMENT_CHANGE_EVENT, onChange);
}

const getSnapshot = (): string => storage.get(StorageKey.ActiveTournamentId) ?? "";

const getNameSnapshot = (): string => storage.get(StorageKey.ActiveTournamentName) ?? "";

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

/**
 * Reactive name of the active tournament (cookie `StorageKey.ActiveTournamentName`), `""` when
 * unset. Also updates on a rename, if the writer dispatches `TOURNAMENT_CHANGE_EVENT`.
 */
export function useActiveTournamentName(): string {
  return useSyncExternalStore(subscribe, getNameSnapshot);
}
