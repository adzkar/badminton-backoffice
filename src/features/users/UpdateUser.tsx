import { Dialog } from "@/components/dialog/Dialog";
import { UsersForm } from "./UsersForm";
import { useUpdateUser } from "@/services/users";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import type { UpdateUserRequest } from "@/types/users";
import { useGetUser } from "@/services/users";
import { queryKeys as authQueryKeys } from "@/services/auth";
import { LoadingAnimation } from "@/components/loadingAnimation/LoadingDots";
import { ROLE_NAME_TO_ID } from "@/constants/user";

interface UpdateUserProps {
  isOpen: boolean;
  onClose: () => void;
  id: string;
}

export const UpdateUser = (props: UpdateUserProps) => {
  const { isOpen, onClose, id } = props;

  const { data, isLoading } = useGetUser(id);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Update User" className="min-w-180">
      {isLoading ? (
        <LoadingAnimation />
      ) : (
        <UpdateUserContent
          id={id}
          onClose={onClose}
          initialValues={{
            name: data?.data.name ?? "",
            email: data?.data.email ?? "",
            role_id: ROLE_NAME_TO_ID[data?.data.roles?.[0] ?? ""] ?? 3,
            tournament_ids: data?.data.tournament_ids ?? [],
          }}
        />
      )}
    </Dialog>
  );
};

interface UpdateUserContentProps {
  id: string;
  onClose: () => void;
  initialValues: Partial<UpdateUserRequest>;
}

const UpdateUserContent = (props: UpdateUserContentProps) => {
  const { id, onClose, initialValues } = props;

  const alert = useAlert();
  const { mutateAsync: updateUser, isPending } = useUpdateUser();
  const queryClient = useQueryClient();

  const handleSubmit = async (value: UpdateUserRequest) => {
    try {
      await updateUser(
        {
          id,
          data: value,
        },
        {
          onSuccess: () => {
            alert({
              message: "User updated successfully",
              severity: "success",
            });
            queryClient.invalidateQueries({ queryKey: ["users", "list"] });
            queryClient.invalidateQueries({ queryKey: authQueryKeys.getProfile() });
            onClose();
          },
        },
      );
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <UsersForm
      isSubmitting={isPending}
      onCancel={onClose}
      onSubmit={handleSubmit}
      initialValues={initialValues}
      isUpdate={true}
    />
  );
};
