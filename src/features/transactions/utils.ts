import type { SelectOption } from "@/components/input/types";
import type { Player } from "@/types/players";
import type { Transaction } from "@/types/transactions";

/**
 * Prepend a selected option when paginated or searched Select options no longer include it,
 * so the trigger can keep rendering the label that belongs to the current value.
 */
export function withSelectedOption<T>(
  options: SelectOption<T>[],
  selectedOption?: SelectOption<T> | null,
): SelectOption<T>[] {
  if (!selectedOption || options.some((option) => Object.is(option.value, selectedOption.value))) {
    return options;
  }

  return [selectedOption, ...options];
}

/**
 * Convert players to Select options for transaction forms, prepending the transaction's
 * current player when infinite pagination has not loaded them yet so edit forms can
 * still display the selected player.
 */
export function toTransactionPlayerOptions(
  players: Player[],
  transaction?: Pick<Transaction, "player_id" | "player_name" | "community_name">,
): SelectOption<string>[] {
  const options = players.map((player) => ({
    value: player.id,
    label: `${player.name} (${player.community.name})`,
  }));

  if (!transaction) {
    return options;
  }

  return withSelectedOption(options, {
    value: transaction.player_id,
    label: `${transaction.player_name} (${transaction.community_name})`,
  });
}
