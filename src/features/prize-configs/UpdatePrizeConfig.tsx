import { Dialog } from "@/components/dialog/Dialog";
import { PrizeConfigForm } from "./PrizeConfigForm";
import { useUpdatePrizeConfig } from "@/services/prize";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages } from "@/i18n/locale";
import { prizeConfigs } from "@/i18n/messages/prizeConfigs";
import type { PrizeConfig } from "@/types/prize";

interface UpdatePrizeConfigProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
  /** Row being edited, taken from the already loaded list (no detail fetch needed). */
  config: PrizeConfig | null;
}

/** Dialog that edits `amount` / `max_pairs` (`PUT /tournaments/{id}/prize-configs/{id}`); `rank` is immutable. */
export const UpdatePrizeConfig = (props: UpdatePrizeConfigProps) => {
  const { isOpen, onClose, tournamentId, config } = props;

  const t = useMessages(prizeConfigs);
  const alert = useAlert();
  const { mutateAsync: updatePrizeConfig, isPending } = useUpdatePrizeConfig(tournamentId);
  const queryClient = useQueryClient();

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.updateTitle} className="min-w-120">
      {config && (
        <PrizeConfigForm
          key={config.id}
          isEdit
          initialValues={config}
          onCancel={onClose}
          isSubmitting={isPending}
          onSubmit={async ({ amount, max_pairs }) => {
            try {
              await updatePrizeConfig(
                { id: config.id, data: { amount, max_pairs } },
                {
                  onSuccess: () => {
                    alert({ message: t.updated, severity: "success" });
                    queryClient.invalidateQueries({
                      queryKey: ["tournaments", tournamentId, "prize-configs", "list"],
                    });
                    onClose();
                  },
                },
              );
            } catch {
              // Shown by the global MutationCache handler.
            }
          }}
        />
      )}
    </Dialog>
  );
};
