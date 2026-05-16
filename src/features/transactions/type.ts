import type { Transaction } from "@/types/transactions";
import type { InitRecordType } from "@/components/table/type";

export type TransactionDataSource = Transaction & InitRecordType;

export type PaymentMethod = "cash" | "transfer" | "qris";

export const PAYMENT_METHOD_OPTIONS: { value: PaymentMethod; label: string }[] = [
  { value: "cash", label: "Cash" },
  { value: "transfer", label: "Transfer" },
  // { value: "qris", label: "QRIS" },
];
