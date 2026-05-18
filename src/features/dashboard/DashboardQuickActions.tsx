import { Icon } from "@iconify/react";
import { Button } from "@/components/button/Button";

export function DashboardQuickActions() {
  return (
    <>
      <h2 className="text-xl font-semibold">Quick Actions</h2>

      <div className="card card-featured space-y-3 p-6">
        <Button
          variant="filled"
          color="primary"
          size="medium"
          className="w-full justify-start"
          icon={<Icon icon="lucide:plus-circle" className="w-5 h-5" />}
        >
          New Tournament
        </Button>
        <Button
          variant="filled"
          color="primary"
          size="medium"
          className="w-full justify-start"
          icon={<Icon icon="lucide:user-plus" className="w-5 h-5" />}
        >
          Add Player
        </Button>
        <Button
          variant="filled"
          color="primary"
          size="medium"
          className="w-full justify-start"
          icon={<Icon icon="lucide:calendar-plus" className="w-5 h-5" />}
        >
          Schedule Match
        </Button>
      </div>
    </>
  );
}
