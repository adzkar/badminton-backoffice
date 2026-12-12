/**
 * Background refetch interval for event-day screens (Schedule match lists; the
 * Dashboard court status and recent matches later). TanStack Query polls only while the
 * tab is visible and catches up on focus/reconnect, so keep it in the 15–30 s band
 * decided in D-09. Setup screens do not poll.
 */
export const EVENT_DAY_REFETCH_MS = 20_000;
