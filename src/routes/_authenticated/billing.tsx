import { createFileRoute, Outlet, useMatchRoute } from "@tanstack/react-router";
import { useNavigate } from "@tanstack/react-router";
import { Tabs } from "@/components/tabs/Tabs";

const BILLING_TABS = [
  { key: "players", label: "Players" },
  { key: "communities", label: "Communities" },
];

export const Route = createFileRoute("/_authenticated/billing")({
  component: BillingLayout,
});

function BillingLayout() {
  const navigate = useNavigate();
  const matchRoute = useMatchRoute();

  const isPlayers = matchRoute({ to: "/billing/players", fuzzy: true });
  const activeKey = isPlayers ? "players" : "communities";

  const handleTabChange = (key: string) => {
    navigate({ to: `/billing/${key}` });
  };

  return (
    <>
      <div className="mb-8 animate-shuttle-up">
        <h1 className="font-display text-4xl">Billing</h1>
        <p className="text-secondary mt-2">
          View outstanding payments and receipts by player or community.
        </p>
      </div>

      <Tabs tabs={BILLING_TABS} activeKey={activeKey} onChange={handleTabChange} className="mb-6" />

      <Outlet />
    </>
  );
}
