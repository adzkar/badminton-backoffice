import { useState, useMemo } from "react";
import { useForm } from "@tanstack/react-form";
import { Icon } from "@iconify/react";
import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { Input } from "@/components/input/Input";
import { InputNumber } from "@/components/input/InputNumber";
import { Select } from "@/components/input/Select";
import { DatePicker } from "@/components/input/DatePicker";
import { usePlayersInfinite } from "@/services/players/usePlayersInfinite";
import { useDebounce } from "@/hooks/useDebounce";
import { validator } from "@/utils/form";
import type { CreateTransactionRequest, UpdateTransactionRequest } from "@/types/transactions";
import { PAYMENT_METHOD_OPTIONS, type PaymentMethod, type TransactionDataSource } from "./type";
import { TRANSACTION_TYPE_OPTIONS } from "@/constants/transaction";
import { toTransactionPlayerOptions } from "./utils";

type TransactionDialogValues = {
  player_id: string;
  transaction_type: number | undefined;
  payment_method: PaymentMethod | undefined;
  amount: number;
  notes: string;
  transacted_at: Date | null;
};

interface TransactionDialogFormProps {
  tournamentId: string;
  /** Pre-filled values when editing; omit to add a new transaction */
  initialValues?: Partial<TransactionDialogValues>;
  onCancel: () => void;
  onSubmit: (data: CreateTransactionRequest | UpdateTransactionRequest) => void;
  isSubmitting?: boolean;
  record?: TransactionDataSource;
}

/**
 * Dialog replacement for `TransactionInlineForm` (which renders a `<tr>` and only fits the table).
 * `TransactionsPage` mounts it below `lg` for both add and edit; keep its fields and payload in
 * step with the inline form. Pitfall: it must be mounted only while open so the form state resets.
 */
export function TransactionDialogForm(props: TransactionDialogFormProps) {
  const { tournamentId, initialValues, onCancel, onSubmit, isSubmitting = false, record } = props;
  const isEdit = !!initialValues?.player_id;

  const [playerSearch, setPlayerSearch] = useState("");
  const debouncedPlayerSearch = useDebounce(playerSearch, 300);
  const { players, isLoading, isLoadingMore, hasMore, loadMore } = usePlayersInfinite({
    tournamentId,
    search: debouncedPlayerSearch,
  });
  const playerOptions = useMemo(
    () => toTransactionPlayerOptions(players, record),
    [players, record],
  );

  const form = useForm({
    defaultValues: {
      player_id: initialValues?.player_id ?? "",
      transaction_type: initialValues?.transaction_type ?? undefined,
      payment_method: initialValues?.payment_method ?? undefined,
      amount: initialValues?.amount ?? 0,
      notes: initialValues?.notes ?? "",
      transacted_at:
        initialValues?.transacted_at ?? (new Date() as TransactionDialogValues["transacted_at"]),
    } satisfies TransactionDialogValues,
    onSubmit: async ({ value }) => {
      onSubmit({
        player_id: value.player_id,
        transaction_type: value.transaction_type,
        payment_method: value.payment_method,
        amount: value.amount,
        notes: value.notes || undefined,
        transacted_at: value.transacted_at
          ? value.transacted_at.toLocaleDateString("en-CA")
          : undefined,
      });
    },
  });

  const requiredError = (meta: { isTouched: boolean; isValid: boolean }) =>
    meta.isTouched && !meta.isValid ? "Required" : undefined;

  return (
    <Dialog
      isOpen
      onClose={onCancel}
      title={isEdit ? "Edit Transaction" : "Add Transaction"}
      disableClickOutside
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <form.Field
          name="player_id"
          validators={{ onChange: (e) => validator(e.value, ["required"]) }}
          children={(field) => (
            <Select
              name={field.name}
              label="Player"
              value={field.state.value || undefined}
              options={playerOptions}
              onChange={(val) => field.handleChange(val)}
              placeholder="Player"
              isSearchable
              onSearch={setPlayerSearch}
              isLoading={isLoading}
              onLoadMore={loadMore}
              hasMore={hasMore}
              isLoadingMore={isLoadingMore}
              error={requiredError(field.state.meta)}
            />
          )}
        />
        <form.Field
          name="transaction_type"
          validators={{ onChange: (e) => validator(String(e.value ?? ""), ["required"]) }}
          children={(field) => (
            <Select<number>
              name={field.name}
              label="Type"
              value={field.state.value}
              options={TRANSACTION_TYPE_OPTIONS}
              onChange={(val) => field.handleChange(val)}
              placeholder="Type"
              error={requiredError(field.state.meta)}
            />
          )}
        />
        <form.Field
          name="payment_method"
          validators={{ onChange: (e) => validator(e.value ?? "", ["required"]) }}
          children={(field) => (
            <Select<PaymentMethod>
              name={field.name}
              label="Method"
              value={field.state.value}
              options={PAYMENT_METHOD_OPTIONS}
              onChange={(val) => field.handleChange(val)}
              placeholder="Method"
              error={requiredError(field.state.meta)}
            />
          )}
        />
        <form.Field
          name="amount"
          validators={{ onChange: (e) => validator(String(e.value), ["required"]) }}
          children={(field) => (
            <InputNumber
              name={field.name}
              label="Amount"
              value={field.state.value}
              onChange={(val) => field.handleChange(val)}
              placeholder="Amount"
              error={requiredError(field.state.meta)}
            />
          )}
        />
        <form.Field
          name="notes"
          children={(field) => (
            <Input
              name={field.name}
              label="Notes"
              type="text"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Notes"
            />
          )}
        />
        <form.Field
          name="transacted_at"
          validators={{ onChange: (e) => validator(e.value ? "x" : "", ["required"]) }}
          children={(field) => (
            <DatePicker
              name={field.name}
              label="Date"
              value={field.state.value}
              onChange={(val) => field.handleChange(val)}
              placeholder="Date"
              direction="column"
              isClearable
              error={requiredError(field.state.meta)}
            />
          )}
        />
        <div className="flex gap-2 justify-end">
          <Button variant="outlined" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
            children={([canSubmit, isFormSubmitting]) => (
              <Button
                type="submit"
                variant="filled"
                color="primary"
                icon={<Icon icon="lucide:save" className="w-4 h-4" />}
                disabled={!canSubmit}
                isLoading={(isFormSubmitting as boolean) || isSubmitting}
              >
                Save
              </Button>
            )}
          />
        </div>
      </form>
    </Dialog>
  );
}
