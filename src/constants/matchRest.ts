/** Rest a player should get between two matches; a shorter gap is flagged, never blocked. */
export const RECOMMENDED_REST_MINUTES = 15;

/**
 * Assumed match length while the real end is unknown. The API has no planned end or duration,
 * so gaps that rely on this value are labelled "estimated".
 */
export const ESTIMATED_MATCH_MINUTES = 20;
