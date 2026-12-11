import { redirect } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import { profileQueryOptions } from "@/services/auth/useGetProfile";
import type { ROLES } from "@/constants/auth";

type Role = (typeof ROLES)[keyof typeof ROLES];

/**
 * Route-level role check for a `beforeLoad`. Waits for the profile (`ensureQueryData`, so a cached
 * profile resolves instantly) before the route renders: admins are never redirected while it loads
 * and viewers never see the page flash. Redirects to `/` when the user has none of `allowed`.
 *
 * Pitfalls: the API stays the real gate. A failed profile fetch is rethrown, not treated as
 * "no role" (a `401` is already handled globally by `setupUnauthorizedHandler`).
 *
 * @example
 * beforeLoad: ({ context }) => requireRoles(context.queryClient, [ROLES.SUPERADMIN, ROLES.ADMIN])
 */
export async function requireRoles(queryClient: QueryClient, allowed: readonly Role[]) {
  const profile = await queryClient.ensureQueryData(profileQueryOptions);
  const roles: string[] = profile.data?.roles ?? [];
  if (!allowed.some((role) => roles.includes(role))) {
    throw redirect({ to: "/" });
  }
}
