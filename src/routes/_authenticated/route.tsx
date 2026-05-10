import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { storage, StorageKey } from "@/utils/storage";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: () => {
    const token = storage.get(StorageKey.AuthToken);
    if (!token) {
      throw redirect({ to: "/login" });
    }
  },
  component: () => (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  ),
});
