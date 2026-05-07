import { createRoute, createRootRoute, createRouter, Outlet } from "@tanstack/react-router";
import { lazy } from "react";

// Lazy load pages
const LoginPage = lazy(() =>
  import("./features/login").then((module) => ({ default: module.LoginPage })),
);
const DashboardPage = lazy(() =>
  import("./features/dashboard").then((module) => ({
    default: module.DashboardPage,
  })),
);

// Root route
const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

// Login route
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

// Authenticated layout route
const authenticatedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "_authenticated",
  component: () => <Outlet />,
});

// Dashboard route
const dashboardRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: "/",
  component: DashboardPage,
});

// Build route tree
const routeTree = rootRoute.addChildren([
  loginRoute,
  authenticatedRoute.addChildren([dashboardRoute]),
]);

// Create router
export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
