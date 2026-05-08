import { Button } from "@/components/button/Button";
import { DatePicker } from "@/components/input/DatePicker";
import { Input } from "@/components/input/Input";
import { Select } from "@/components/input/Select";
import type { TournamentRequest, TournamentStatus } from "@/types/tournaments";
import { useForm } from "@tanstack/react-form";

interface TournamentFormProps {
  initialValues?: TournamentRequest;
  onSubmit?: (data: TournamentRequest) => void;
  onCancel: () => void;
}

const STATUS_OPTIONS: { label: string; value: TournamentStatus }[] = [
  { label: "Draft", value: "draft" },
  { label: "Active", value: "active" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export const TournamentForm = (props: TournamentFormProps) => {
  const { initialValues, onSubmit, onCancel } = props;

  const form = useForm({
    defaultValues: {
      name: initialValues?.name ?? "",
      started_at: initialValues?.started_at ?? "",
      ended_at: initialValues?.ended_at ?? "",
      registration_fee: initialValues?.registration_fee ?? 0,
      shuttle_deposit: initialValues?.shuttle_deposit ?? 0,
      shuttle_price: initialValues?.shuttle_price ?? 0,
      status: initialValues?.status ?? "draft",
    } satisfies TournamentRequest,
    onSubmit: async ({ value }) => {
      onSubmit?.(value);
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
      className="flex flex-col gap-4"
    >
      <form.Field name="name">
        {(field) => (
          <Input
            name={field.name}
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
            label="Name"
            placeholder="Tournament name"
            direction="row"
          />
        )}
      </form.Field>

      <form.Field name="started_at">
        {(field) => (
          <DatePicker
            name={field.name}
            value={field.state.value ? new Date(field.state.value) : null}
            onChange={(date) => field.handleChange(date ? date.toISOString() : "")}
            label="Start Date"
            placeholder="Choose start date"
            direction="row"
            isClearable
          />
        )}
      </form.Field>

      <form.Field name="ended_at">
        {(field) => (
          <DatePicker
            name={field.name}
            value={field.state.value ? new Date(field.state.value) : null}
            onChange={(date) => field.handleChange(date ? date.toISOString() : "")}
            label="End Date"
            placeholder="Choose end date"
            direction="row"
            isClearable
          />
        )}
      </form.Field>

      <form.Field name="registration_fee">
        {(field) => (
          <Input
            name={field.name}
            type="number"
            value={String(field.state.value)}
            onChange={(e) => field.handleChange(Number(e.target.value))}
            label="Registration Fee"
            placeholder="0"
            direction="row"
          />
        )}
      </form.Field>

      <form.Field name="shuttle_deposit">
        {(field) => (
          <Input
            name={field.name}
            type="number"
            value={String(field.state.value)}
            onChange={(e) => field.handleChange(Number(e.target.value))}
            label="Shuttle Deposit"
            placeholder="0"
            direction="row"
          />
        )}
      </form.Field>

      <form.Field name="shuttle_price">
        {(field) => (
          <Input
            name={field.name}
            type="number"
            value={String(field.state.value)}
            onChange={(e) => field.handleChange(Number(e.target.value))}
            label="Shuttle Price"
            placeholder="0"
            direction="row"
          />
        )}
      </form.Field>

      <form.Field name="status">
        {(field) => (
          <Select
            name={field.name}
            value={field.state.value}
            options={STATUS_OPTIONS}
            onChange={(value) => field.handleChange(value)}
            label="Status"
            direction="row"
          />
        )}
      </form.Field>

      <div className="flex gap-2 justify-end">
        <Button variant="outlined" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
};
