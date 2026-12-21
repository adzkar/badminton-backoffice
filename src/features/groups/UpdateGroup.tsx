import { Dialog } from "@/components/dialog/Dialog";
import { useAlert } from "@/hooks/useAlert";
import { useGetGroup, useUpdateGroup } from "@/services/groups";
import { useQueryClient } from "@tanstack/react-query";
import type { UpdateGroupRequest } from "@/types/groups";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { GroupForm } from "./GroupForm";

interface UpdateGroupProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
  tournamentId: string;
}

export const UpdateGroup = (props: UpdateGroupProps) => {
  const { isOpen, onClose, id, tournamentId } = props;

  const { data, isLoading } = useGetGroup(tournamentId, id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Update Group" className="min-w-120">
      {isLoading ? (
        <LoadingAnimation />
      ) : (
        <UpdateGroupContent
          id={id}
          tournamentId={tournamentId}
          onClose={onClose}
          initialValues={{
            name: data?.data.name ?? "",
            pair_ids: data?.data.members.map((m) => m.pair_id) ?? [],
          }}
        />
      )}
    </Dialog>
  );
};

interface UpdateGroupContentProps {
  id: string;
  tournamentId: string;
  onClose: () => void;
  initialValues: Partial<UpdateGroupRequest>;
}

const UpdateGroupContent = (props: UpdateGroupContentProps) => {
  const { id, tournamentId, onClose, initialValues } = props;

  const alert = useAlert();
  const { mutateAsync: updateGroup, isPending } = useUpdateGroup(tournamentId);
  const queryClient = useQueryClient();

  const handleSubmit = async (value: UpdateGroupRequest) => {
    try {
      await updateGroup(
        { id, data: value },
        {
          onSuccess: () => {
            alert({
              message: "Group updated successfully",
              severity: "success",
            });
            queryClient.invalidateQueries({
              queryKey: ["tournaments", tournamentId, "groups", "list"],
            });
            queryClient.invalidateQueries({
              queryKey: ["tournaments", tournamentId, "groups", "detail", id],
            });
            onClose();
          },
        },
      );
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <GroupForm
      isSubmitting={isPending}
      onCancel={onClose}
      onSubmit={handleSubmit}
      initialValues={initialValues}
      tournamentId={tournamentId}
    />
  );
};
