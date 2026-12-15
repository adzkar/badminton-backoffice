/** Largest phase order the API accepts (`sequence` is a 16-bit integer). */
export const MAX_PHASE_ORDER = 32767;

/** Whether the raw field text is a whole number from 1 to `MAX_PHASE_ORDER`. */
export function isValidPhaseOrder(raw: string): boolean {
  return /^\d+$/.test(raw) && Number(raw) >= 1 && Number(raw) <= MAX_PHASE_ORDER;
}
