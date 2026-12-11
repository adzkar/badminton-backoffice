import { createFileRoute, Outlet } from "@tanstack/react-router";
import { ROLES } from "@/constants/auth";
import { requireRoles } from "@/utils/routeGuards";

/** Pathless layout: every prize page inherits the admin/superadmin guard (viewers go to `/`). */
export const Route = createFileRoute("/_authenticated/_prize")({
  beforeLoad: ({ context }) => requireRoles(context.queryClient, [ROLES.SUPERADMIN, ROLES.ADMIN]),
  component: Outlet,
});
