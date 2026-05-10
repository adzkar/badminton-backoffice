import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useCreateGroup } from "@/services/groups";
import { useQueryClient } from "@tanstack/react-query";
import type { CreateGroupRequest } from "@/types/groups";
import { GroupForm } from "./GroupForm";

interface CreateGroupProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
}

export const CreateGroup = (props: CreateGroupProps) => {
  const { isOpen, onClose, tournamentId } = props;

  const alert = useAlert();
  const { mutateAsync: createGroup } = useCreateGroup(tournamentId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: CreateGroupRequest) => {
    await createGroup(value, {
      onSuccess: () => {
        alert({
          message: "Group created successfully",
          severity: "success",
        });
        queryClient.invalidateQueries({
          queryKey: ["tournaments", tournamentId, "groups", "list"],
        });
        onClose();
      },
      onError: () => {
        alert({
          message: "Failed to create group",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Create Group" className="min-w-120">
      <GroupForm onCancel={onClose} onSubmit={handleSubmit} tournamentId={tournamentId} />
    </Dialog>
  );
};
