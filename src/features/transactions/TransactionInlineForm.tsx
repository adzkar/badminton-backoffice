import { useState, useMemo } from "react";
import { useForm } from "@tanstack/react-form";
import { Icon } from "@iconify/react";
import { Button } from "@/components/button/Button";
import { Input } from "@/components/input/Input";
import { InputNumber } from "@/components/input/InputNumber";
import { Select } from "@/components/input/Select";
import { DatePicker } from "@/components/input/DatePicker";
import { usePlayersInfinite } from "@/services/players/usePlayersInfinite";
import { useDebounce } from "@/hooks/useDebounce";
import { validator } from "@/utils/form";
import type { CreateTransactionRequest, UpdateTransactionRequest } from "@/types/transactions";
import type { TransactionDataSource, PaymentMethod } from "./type";
import { PAYMENT_METHOD_OPTIONS } from "./type";
import { TRANSACTION_TYPE_OPTIONS } from "@/constants/transaction";
import { toTransactionPlayerOptions } from "./utils";

type TransactionFormValues = {
  player_id: string;
  transaction_type: number | undefined;
  payment_method: PaymentMethod | undefined;
  amount: number;
  notes: string;
  transacted_at: Date | null;
};

interface TransactionInlineFormProps {
  tournamentId: string;
  initialValues?: Partial<TransactionFormValues>;
  colSpan: number;
  onCancel: () => void;
  onSubmit: (data: CreateTransactionRequest | UpdateTransactionRequest) => void;
  isSubmitting?: boolean;
  isNewRow?: boolean;
  record?: TransactionDataSource;
}

export function TransactionInlineForm(props: TransactionInlineFormProps) {
  const {
    tournamentId,
    initialValues,
    colSpan,
    onCancel,
    onSubmit,
    isSubmitting = false,
    isNewRow = false,
    record,
  } = props;

  const [playerSearch, setPlayerSearch] = useState("");
  const debouncedPlayerSearch = useDebounce(playerSearch, 300);

  const {
    players,
    isLoading: isLoadingPlayers,
    isLoadingMore,
    hasMore,
    loadMore,
  } = usePlayersInfinite({ tournamentId, search: debouncedPlayerSearch });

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
        initialValues?.transacted_at ?? (new Date() as TransactionFormValues["transacted_at"]),
    } satisfies TransactionFormValues,
    onSubmit: async ({ value }) => {
      const payload: CreateTransactionRequest | UpdateTransactionRequest = {
        player_id: value.player_id,
        transaction_type: value.transaction_type,
        payment_method: value.payment_method,
        amount: value.amount,
        notes: value.notes || undefined,
        transacted_at: value.transacted_at
          ? value.transacted_at.toLocaleDateString("en-CA")
          : undefined,
      };
      onSubmit(payload);
    },
  });

  const tdClass =
    "border-solid border-b-[1px] border-b-[var(--color-border)] px-4 py-2 bg-[var(--color-bg-tertiary)]";

  return (
    <tr className="text-sm border-solid bg-[var(--color-bg-tertiary)]">
      {/* Player */}
      {(isNewRow || initialValues?.player_id) && (
        <td className={tdClass}>
          <form.Field
            name="player_id"
            validators={{ onChange: (e) => validator(e.value, ["required"]) }}
            children={(field) => (
              <Select
                name={field.name}
                value={field.state.value || undefined}
                options={playerOptions}
                onChange={(val) => field.handleChange(val)}
                placeholder="Player"
                isSearchable
                onSearch={setPlayerSearch}
                isLoading={isLoadingPlayers}
                onLoadMore={loadMore}
                hasMore={hasMore}
                isLoadingMore={isLoadingMore}
                error={
                  field.state.meta.isTouched && !field.state.meta.isValid ? "Required" : undefined
                }
              />
            )}
          />
        </td>
      )}

      {/* Transaction Type */}
      <td className={tdClass} colSpan={isNewRow || initialValues?.player_id ? 1 : 2}>
        <form.Field
          name="transaction_type"
          validators={{
            onChange: (e) => validator(String(e.value ?? ""), ["required"]),
          }}
          children={(field) => (
            <Select<number>
              name={field.name}
              value={field.state.value}
              options={TRANSACTION_TYPE_OPTIONS}
              onChange={(val) => field.handleChange(val)}
              placeholder="Type"
              error={
                field.state.meta.isTouched && !field.state.meta.isValid ? "Required" : undefined
              }
            />
          )}
        />
      </td>

      {/* Payment Method */}
      <td className={tdClass}>
        <form.Field
          name="payment_method"
          validators={{
            onChange: (e) => validator(e.value ?? "", ["required"]),
          }}
          children={(field) => (
            <Select<PaymentMethod>
              name={field.name}
              value={field.state.value}
              options={PAYMENT_METHOD_OPTIONS}
              onChange={(val) => field.handleChange(val)}
              placeholder="Method"
              error={
                field.state.meta.isTouched && !field.state.meta.isValid ? "Required" : undefined
              }
            />
          )}
        />
      </td>

      {/* Amount */}
      <td className={tdClass}>
        <form.Field
          name="amount"
          validators={{
            onChange: (e) => validator(String(e.value), ["required"]),
          }}
          children={(field) => (
            <InputNumber
              name={field.name}
              value={field.state.value}
              onChange={(val) => field.handleChange(val)}
              placeholder="Amount"
              error={
                field.state.meta.isTouched && !field.state.meta.isValid ? "Required" : undefined
              }
            />
          )}
        />
      </td>

      {/* Notes */}
      <td className={tdClass}>
        <form.Field
          name="notes"
          children={(field) => (
            <Input
              name={field.name}
              type="text"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Notes"
            />
          )}
        />
      </td>

      {/* Transacted At */}
      <td className={tdClass}>
        <form.Field
          name="transacted_at"
          validators={{
            onChange: (e) => validator(e.value ? "x" : "", ["required"]),
          }}
          children={(field) => (
            <DatePicker
              name={field.name}
              value={field.state.value}
              onChange={(val) => field.handleChange(val)}
              placeholder="Date"
              isClearable
              error={
                field.state.meta.isTouched && !field.state.meta.isValid ? "Required" : undefined
              }
            />
          )}
        />
      </td>

      {/* Actions */}
      <td className={tdClass} colSpan={colSpan}>
        <div className="flex items-center justify-end gap-1">
          <Button variant="outlined" size="small" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
            children={([canSubmit, isFormSubmitting]) => (
              <Button
                variant="filled"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:save" className="w-3.5 h-3.5" />}
                disabled={!canSubmit}
                isLoading={(isFormSubmitting as boolean) || isSubmitting}
                onClick={() => form.handleSubmit()}
              >
                Save
              </Button>
            )}
          />
        </div>
      </td>
    </tr>
  );
}
