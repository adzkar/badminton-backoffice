import { StrictMode } from "react";
import { AlertProvider } from "./components/alert";
import { createRoot } from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { routeTree } from "./routeTree.gen";
import { setupUnauthorizedHandler } from "./services/errorHandler";
import { notifyMutationError, notifyQueryError } from "./services/globalErrorHandler";
import { storage } from "./utils/storage";
import "./index.css";

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => notifyQueryError(error, query),
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => notifyMutationError(error, mutation.meta),
  }),
});

const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  context: { queryClient },
});

setupUnauthorizedHandler(queryClient, () => {
  storage.clearAuth();
  router.navigate({ to: "/login" });
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const rootElement = document.getElementById("root")!;

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AlertProvider>
        <RouterProvider router={router} />
      </AlertProvider>
    </QueryClientProvider>
  </StrictMode>,
);
