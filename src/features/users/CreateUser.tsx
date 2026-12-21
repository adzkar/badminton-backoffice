import { Dialog } from "@/components/dialog/Dialog";
import { UsersForm } from "./UsersForm";
import { useCreateUser } from "@/services/users";
import { useAlert } from "@/hooks/useAlert";
import { useQueryClient } from "@tanstack/react-query";
import type { CreateUserRequest, UpdateUserRequest } from "@/types/users";

interface CreateUserProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateUser = (props: CreateUserProps) => {
  const { isOpen, onClose } = props;

  const alert = useAlert();
  const { mutateAsync: createUser, isPending } = useCreateUser();
  const queryClient = useQueryClient();

  const handleSubmit = async (value: CreateUserRequest | UpdateUserRequest) => {
    try {
      await createUser(value as CreateUserRequest, {
        onSuccess: () => {
          alert({
            message: "User created successfully",
            severity: "success",
          });
          queryClient.invalidateQueries({ queryKey: ["users", "list"] });
          onClose();
        },
      });
    } catch {
      // Shown by the global MutationCache handler.
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Create User" className="min-w-180">
      <UsersForm isSubmitting={isPending} onCancel={onClose} onSubmit={handleSubmit} />
    </Dialog>
  );
};
