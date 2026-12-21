import { Dialog } from "@/components/dialog/Dialog";
import { PrizeConfigForm } from "./PrizeConfigForm";
import { useCreatePrizeConfig } from "@/services/prize";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import { useMessages } from "@/i18n/locale";
import { prizeConfigs } from "@/i18n/messages/prizeConfigs";

interface CreatePrizeConfigProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
}

/** Dialog that creates a prize config (`POST /tournaments/{id}/prize-configs`). A duplicate live rank returns `409`. */
export const CreatePrizeConfig = (props: CreatePrizeConfigProps) => {
  const { isOpen, onClose, tournamentId } = props;

  const t = useMessages(prizeConfigs);
  const alert = useAlert();
  const { mutateAsync: createPrizeConfig, isPending } = useCreatePrizeConfig(tournamentId);
  const queryClient = useQueryClient();

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={t.createTitle} className="min-w-120">
      <PrizeConfigForm
        onCancel={onClose}
        isSubmitting={isPending}
        onSubmit={async (value) => {
          try {
            await createPrizeConfig(value, {
              onSuccess: () => {
                alert({ message: t.created, severity: "success" });
                queryClient.invalidateQueries({
                  queryKey: ["tournaments", tournamentId, "prize-configs", "list"],
                });
                onClose();
              },
            });
          } catch {
            // Shown by the global MutationCache handler.
          }
        }}
      />
    </Dialog>
  );
};
