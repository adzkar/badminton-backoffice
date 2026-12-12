import { ApiError } from "@/services/errorHandler";

/**
 * Hint for the placement errors admins can fix themselves. The global handler already shows the
 * API `message`; this adds what to do next. Matches on status plus the API's message text
 * (`src/error.rs` in the API), so an unknown error returns `null` and only the message shows.
 */
export function getPlacementErrorHint(error: unknown): string | null {
  if (!(error instanceof ApiError)) return null;
  const { statusCode, message } = error;
  if (statusCode === 400 && /has no prize configuration/i.test(message))
    return "Add a prize config for this rank on the Prize Config page first.";
  if (statusCode === 409 && /configured maximum/i.test(message))
    return "Raise max pairs for this rank on the Prize Config page, or pick another rank.";
  if (statusCode === 409 && /already has an active prize rank/i.test(message))
    return "This pair is already placed. Edit or delete its existing placement instead.";
  return null;
}
