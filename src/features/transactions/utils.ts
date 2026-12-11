import type { SelectOption } from "@/components/input/types";
import type { Player } from "@/types/players";
import type { Transaction } from "@/types/transactions";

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

  if (!transaction || options.some((option) => option.value === transaction.player_id)) {
    return options;
  }

  return [
    {
      value: transaction.player_id,
      label: `${transaction.player_name} (${transaction.community_name})`,
    },
    ...options,
  ];
}
