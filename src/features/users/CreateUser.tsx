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
  const { mutateAsync: createUser } = useCreateUser();
  const queryClient = useQueryClient();

  const handleSubmit = async (value: CreateUserRequest | UpdateUserRequest) => {
    await createUser(value as CreateUserRequest, {
      onSuccess: () => {
        alert({
          message: "User created successfully",
          severity: "success",
        });
        queryClient.invalidateQueries({ queryKey: ["users", "list"] });
        onClose();
      },
      onError: () => {
        alert({
          message: "Failed to create user",
          severity: "error",
        });
      },
    });
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Create User" className="min-w-180">
      <UsersForm onCancel={onClose} onSubmit={handleSubmit} />
    </Dialog>
  );
};
