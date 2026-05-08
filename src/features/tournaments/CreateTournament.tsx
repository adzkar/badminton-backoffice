import { Dialog } from "@/components/dialog/Dialog";
import { TournamentForm } from "./TournamentForm";

interface CreateTournamentProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateTournament = (props: CreateTournamentProps) => {
  const { isOpen, onClose } = props;

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Create Tournament" className="min-w-180">
      <TournamentForm onCancel={onClose} onSubmit={(_value) => {}} />
    </Dialog>
  );
};
