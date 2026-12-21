import { useActiveTournament } from "@/hooks/useActiveTournament";
import { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  useGetTransactions,
  useCreateTransaction,
  useUpdateTransaction,
  useDeleteTransaction,
  queryKeys,
} from "@/services/transactions";
import { Button } from "@/components/button/Button";
import { Dialog } from "@/components/dialog/Dialog";
import { Input } from "@/components/input/Input";
import { Select } from "@/components/input/Select";
import type { SelectOption } from "@/components/input/types";
import { Table } from "@/components/table/Table";
import type { TableColumn, TableCardLayout } from "@/components/table/type";
import type { PageSizeType } from "@/components/pagination/type";
import { useDebounce } from "@/hooks/useDebounce";
import { useAlert } from "@/hooks/useAlert";
import { useIsSmallerThanDesktop } from "@/hooks/useScreenSize";
import { dataSourceFormatter } from "@/utils/table";
import { intlFormatDate } from "@/utils/date";
import type { CreateTransactionRequest, UpdateTransactionRequest } from "@/types/transactions";
import type { TransactionDataSource } from "./type";
import { TransactionInlineForm } from "./TransactionInlineForm";
import { TransactionDialogForm } from "./TransactionDialogForm";
import { RestoreTransaction } from "./RestoreTransaction";
import { ShowDeletedToggle } from "@/components/showDeletedToggle/ShowDeletedToggle";
import { DeletedChip } from "@/components/showDeletedToggle/DeletedChip";
import { useGetProfile } from "@/services/auth";
import { ROLES } from "@/constants/auth";
import { TRANSACTION_TYPE_OPTIONS } from "@/constants/transaction";
import { usePlayersInfinite } from "@/services/players/usePlayersInfinite";
import { withSelectedOption } from "./utils";

const ACTIONS_COL_SPAN = 1;
const PAYOUT_LOCK_HINT = "Managed by prize payout; void the payout to change it.";

/**
 * Payment ledger: filters (search, player, type), inline add/edit row, delete.
 * Below `lg` rows render as cards (Table `cardLayout`) and add/edit opens `TransactionDialogForm`
 * instead of the inline `<tr>`; payout-locked rows show the same hint and no actions.
 * Rows with `prize_rank_id` were written by a prize payout: the API answers 409 to edit/delete,
 * so the actions are replaced by a visible hint.
 * "Show deleted" (admin/superadmin, off by default, part of the query key) lists soft-deleted rows
 * with a "Deleted" chip and Restore instead of edit/delete. Payout rows never offer Restore.
 * Payout rows link to their prize rank (`/prize-ranks?rank=<id>`) for admin/superadmin.
 *
 * Route: `/transactions` (see `docs/map/routes.md`).
 * Services: `transactions`.
 */
export function TransactionsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeType>(10);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAddingRow, setIsAddingRow] = useState(false);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const [filterPlayerId, setFilterPlayerId] = useState<string | undefined>(undefined);
  const [filterTransactionType, setFilterTransactionType] = useState<number | undefined>(undefined);
  const [playerFilterSearch, setPlayerFilterSearch] = useState("");
  const [selectedFilterPlayerOption, setSelectedFilterPlayerOption] =
    useState<SelectOption<string> | null>(null);

  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [restoreId, setRestoreId] = useState<string | null>(null);

  const { data: profileData } = useGetProfile();
  const roles = profileData?.data?.roles ?? [];
  const canRestore = roles.includes(ROLES.SUPERADMIN) || roles.includes(ROLES.ADMIN);
  const showDeleted = canRestore && includeDeleted;
  // Same roles as the `/prize-ranks` route guard; anyone else would be redirected.
  const canOpenPrizeRanks = roles.includes(ROLES.SUPERADMIN) || roles.includes(ROLES.ADMIN);

  const prizeRankLink = (rankId: string) =>
    canOpenPrizeRanks && (
      <Link to="/prize-ranks" search={{ rank: rankId }} className="text-primary underline">
        View prize rank
      </Link>
    );

  const debouncedSearch = useDebounce(search);
  const debouncedPlayerFilterSearch = useDebounce(playerFilterSearch, 300);
  const tournamentId = useActiveTournament();
  const alert = useAlert();
  const queryClient = useQueryClient();
  const isCardView = useIsSmallerThanDesktop();

  const {
    players: filterPlayers,
    isLoading: isLoadingFilterPlayers,
    isLoadingMore: isLoadingMoreFilterPlayers,
    hasMore: hasMoreFilterPlayers,
    loadMore: loadMoreFilterPlayers,
  } = usePlayersInfinite({ tournamentId, search: debouncedPlayerFilterSearch });

  const filterPlayerOptions = useMemo(() => {
    const options = filterPlayers.map((p) => ({
      value: p.id,
      label: `${p.name} (${p.community.name})`,
    }));
    return withSelectedOption(options, selectedFilterPlayerOption);
  }, [filterPlayers, selectedFilterPlayerOption]);

  const { data, isLoading } = useGetTransactions(tournamentId, {
    page,
    page_size: pageSize,
    search: debouncedSearch || undefined,
    player_id: filterPlayerId,
    transaction_type: filterTransactionType,
    include_deleted: showDeleted || undefined,
  });

  const { mutateAsync: createTransaction, isPending: isCreating } =
    useCreateTransaction(tournamentId);
  const { mutateAsync: updateTransaction, isPending: isUpdating } =
    useUpdateTransaction(tournamentId);
  const { mutateAsync: deleteTransaction, isPending: isDeleting } =
    useDeleteTransaction(tournamentId);

  const transactions: TransactionDataSource[] = useMemo(
    () => dataSourceFormatter(data?.data.items ?? [], (item) => item.id),
    [data],
  );
  const total = data?.data.total ?? 0;

  const invalidateList = () =>
    queryClient.invalidateQueries({
      queryKey: queryKeys.getTransactions(tournamentId, {
        page,
        page_size: pageSize,
        search: debouncedSearch || undefined,
        player_id: filterPlayerId,
        transaction_type: filterTransactionType,
        include_deleted: showDeleted || undefined,
      }),
    });

  const handleCreate = async (values: CreateTransactionRequest | UpdateTransactionRequest) => {
    try {
      await createTransaction(values as CreateTransactionRequest, {
        onSuccess: () => {
          alert({
            message: "Transaction created successfully",
            severity: "success",
          });
          invalidateList();
          setIsAddingRow(false);
        },
      });
    } catch {
      // The global MutationCache handler already showed the API message.
    }
  };

  const handleUpdate = async (
    id: string,
    values: CreateTransactionRequest | UpdateTransactionRequest,
  ) => {
    try {
      await updateTransaction(
        { id, data: values as UpdateTransactionRequest },
        {
          onSuccess: () => {
            alert({
              message: "Transaction updated successfully",
              severity: "success",
            });
            invalidateList();
            setEditingId(null);
          },
        },
      );
    } catch {
      // The global MutationCache handler already showed the API message.
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTransaction(id, {
        onSuccess: () => {
          alert({
            message: "Transaction deleted successfully",
            severity: "success",
          });
          invalidateList();
          setConfirmingDeleteId(null);
        },
      });
    } catch {
      // The global MutationCache handler already showed the API message.
    }
  };

  const columns: TableColumn<TransactionDataSource>[] = [
    {
      label: "Player",
      fnDataIndex: (r) => r.player_name,
      render: (r) => (
        <div>
          <div className="flex items-center gap-2">
            <span className="capitalize">{r.player_name}</span>
            <DeletedChip deletedAt={r.deleted_at} />
          </div>
          <div className="text-xs text-secondary capitalize">{r.community_name}</div>
        </div>
      ),
    },
    {
      label: "Type",
      fnDataIndex: (r) => r.transaction_type_name,
      render: (r) => {
        const typeOption = TRANSACTION_TYPE_OPTIONS.find(
          (option) => option.value === r.transaction_type,
        );
        return typeOption ? typeOption.label : r.transaction_type_name;
      },
    },
    {
      label: "Method",
      fnDataIndex: (r) => r.payment_method,
      render: (r) => <span className="capitalize">{r.payment_method}</span>,
    },
    {
      label: "Amount",
      fnDataIndex: (r) => r.amount,
      render: (r) => (
        <span className="font-mono">
          {r.amount.toLocaleString("id-ID", {
            style: "currency",
            currency: "IDR",
          })}
        </span>
      ),
    },
    {
      label: "Notes",
      fnDataIndex: (r) => r.notes ?? "-",
      render: (r) => <span className="text-secondary">{r.notes || "-"}</span>,
    },
    {
      label: "Date",
      fnDataIndex: (r) => r.transacted_at,
      render: (r) => intlFormatDate(new Date(r.transacted_at), "en"),
    },
    {
      label: "",
      fnDataIndex: (r) => r.id,
      render: (r) =>
        r.prize_rank_id ? (
          <div className="flex items-start justify-end gap-1 text-xs text-secondary max-w-56 text-right">
            <Icon icon="lucide:lock" className="w-4 h-4 shrink-0" />
            <div className="flex flex-col items-end gap-1">
              <span>{PAYOUT_LOCK_HINT}</span>
              {prizeRankLink(r.prize_rank_id)}
            </div>
          </div>
        ) : r.deleted_at ? (
          <div className="flex justify-end">
            {canRestore && (
              <Button
                variant="outlined"
                color="primary"
                size="small"
                icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
                onClick={() => setRestoreId(r.id)}
              >
                Restore
              </Button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="text"
              color="primary"
              size="small"
              icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
              aria-label="Edit"
              disabled={isDeleting || isAddingRow}
              onClick={() => {
                setIsAddingRow(false);
                setEditingId(r.id);
              }}
            />
            <Button
              variant="text"
              color="danger"
              size="small"
              icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
              aria-label="Delete"
              disabled={isDeleting || !!editingId || isAddingRow}
              onClick={() => setConfirmingDeleteId(r.id)}
            />
          </div>
        ),
    },
  ];

  const formatAmount = (amount: number) =>
    amount.toLocaleString("id-ID", { style: "currency", currency: "IDR" });

  const cardLayout: TableCardLayout<TransactionDataSource> = {
    below: "lg",
    title: (r) => (
      <div>
        <div className="flex items-center gap-2">
          <span className="capitalize">{r.player_name}</span>
          <DeletedChip deletedAt={r.deleted_at} />
        </div>
        <div className="text-xs text-secondary capitalize font-normal">{r.community_name}</div>
      </div>
    ),
    status: (r) => <span className="font-mono">{formatAmount(r.amount)}</span>,
    facts: [
      {
        label: "Type",
        render: (r) =>
          TRANSACTION_TYPE_OPTIONS.find((o) => o.value === r.transaction_type)?.label ??
          r.transaction_type_name,
      },
      { label: "Method", render: (r) => <span className="capitalize">{r.payment_method}</span> },
      { label: "Date", render: (r) => intlFormatDate(new Date(r.transacted_at), "en") },
      { label: "Notes", render: (r) => r.notes || "-" },
    ],
    primaryAction: (r) =>
      r.prize_rank_id ? (
        <div className="flex items-start gap-1 text-xs text-secondary !w-auto">
          <Icon icon="lucide:lock" className="w-4 h-4 shrink-0" />
          <div className="flex flex-col items-start gap-1">
            <span>{PAYOUT_LOCK_HINT}</span>
            {prizeRankLink(r.prize_rank_id)}
          </div>
        </div>
      ) : r.deleted_at ? (
        canRestore ? (
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:undo-2" className="w-4 h-4" />}
            onClick={() => setRestoreId(r.id)}
          >
            Restore
          </Button>
        ) : null
      ) : (
        <div className="flex gap-2 [&>*]:flex-1">
          <Button
            variant="outlined"
            color="primary"
            icon={<Icon icon="lucide:pencil" className="w-4 h-4" />}
            disabled={isDeleting}
            onClick={() => setEditingId(r.id)}
          >
            Edit
          </Button>
          <Button
            variant="outlined"
            color="danger"
            icon={<Icon icon="lucide:trash-2" className="w-4 h-4" />}
            disabled={isDeleting}
            onClick={() => setConfirmingDeleteId(r.id)}
          >
            Delete
          </Button>
        </div>
      ),
  };

  const editingRecord = editingId ? transactions.find((t) => t.id === editingId) : undefined;

  const newRow = isAddingRow ? (
    <TransactionInlineForm
      tournamentId={tournamentId}
      colSpan={ACTIONS_COL_SPAN}
      onCancel={() => setIsAddingRow(false)}
      onSubmit={handleCreate}
      isSubmitting={isCreating}
      isNewRow
    />
  ) : null;

  const editableRow = {
    editingKey: editingId,
    newRow,
    renderEditRow: (record: TransactionDataSource) => (
      <TransactionInlineForm
        tournamentId={tournamentId}
        colSpan={ACTIONS_COL_SPAN}
        initialValues={{
          player_id: record.player_id,
          transaction_type: record.transaction_type,
          payment_method: record.payment_method,
          amount: record.amount,
          notes: record.notes ?? "",
          transacted_at: record.transacted_at ? new Date(record.transacted_at) : null,
        }}
        onCancel={() => setEditingId(null)}
        onSubmit={(values) => handleUpdate(record.id, values)}
        isSubmitting={isUpdating}
        record={record}
      />
    ),
  };

  return (
    <>
      {/* Header */}
      <div className="mb-8 animate-shuttle-up">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-4xl">Transactions</h1>
            <p className="text-secondary mt-2">
              Manage financial transactions for this tournament.
            </p>
          </div>
          <Button
            variant="filled"
            color="primary"
            icon={<Icon icon="lucide:plus" className="w-4 h-4" />}
            disabled={!tournamentId || !!editingId}
            onClick={() => {
              setEditingId(null);
              setIsAddingRow(true);
            }}
          >
            Add Transaction
          </Button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="w-full max-w-sm">
          <Input
            name="search"
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            prefixIcon={<Icon icon="lucide:search" className="w-4 h-4" />}
          />
        </div>
        <div className="w-full sm:w-56">
          <Select
            name="filter_player_id"
            value={filterPlayerId ?? ""}
            options={[{ value: "", label: "All players" }, ...filterPlayerOptions]}
            onChange={(val) => {
              const nextPlayerId = val || undefined;
              setFilterPlayerId(nextPlayerId);
              setSelectedFilterPlayerOption(
                nextPlayerId
                  ? (filterPlayerOptions.find((option) => option.value === nextPlayerId) ?? null)
                  : null,
              );
              setPage(1);
            }}
            placeholder="Filter by player"
            isSearchable
            onSearch={setPlayerFilterSearch}
            isLoading={isLoadingFilterPlayers}
            onLoadMore={loadMoreFilterPlayers}
            hasMore={hasMoreFilterPlayers}
            isLoadingMore={isLoadingMoreFilterPlayers}
          />
        </div>
        <div className="w-full sm:w-52">
          <Select<number | "">
            name="filter_transaction_type"
            value={filterTransactionType ?? ""}
            options={[{ value: "", label: "All types" }, ...TRANSACTION_TYPE_OPTIONS]}
            onChange={(val) => {
              setFilterTransactionType(val !== "" ? (val as number) : undefined);
              setPage(1);
            }}
            placeholder="Filter by type"
          />
        </div>
        {canRestore && (
          <div className="flex items-center">
            <ShowDeletedToggle
              checked={includeDeleted}
              onChange={(checked) => {
                setIncludeDeleted(checked);
                setPage(1);
                setEditingId(null);
                setIsAddingRow(false);
              }}
            />
          </div>
        )}
      </div>

      {/* Table */}
      <Table
        tableId="transactions"
        columns={columns}
        dataSource={transactions}
        isLoading={isLoading}
        emptyText={tournamentId ? "No transactions found." : "No active tournament selected."}
        editableRow={isCardView ? undefined : editableRow}
        cardLayout={cardLayout}
        pagination={{
          total,
          currentPage: page,
          onChangeCurrentPage: (p) => setPage(p),
          pageSize,
          onChangePageSize: (s) => {
            setPageSize(s as PageSizeType);
            setPage(1);
          },
          hideOnOnePage: true,
        }}
      />
      {isCardView && isAddingRow && (
        <TransactionDialogForm
          tournamentId={tournamentId}
          onCancel={() => setIsAddingRow(false)}
          onSubmit={handleCreate}
          isSubmitting={isCreating}
        />
      )}
      {isCardView && editingRecord && !editingRecord.prize_rank_id && !editingRecord.deleted_at && (
        <TransactionDialogForm
          key={editingRecord.id}
          tournamentId={tournamentId}
          initialValues={{
            player_id: editingRecord.player_id,
            transaction_type: editingRecord.transaction_type,
            payment_method: editingRecord.payment_method,
            amount: editingRecord.amount,
            notes: editingRecord.notes ?? "",
            transacted_at: editingRecord.transacted_at
              ? new Date(editingRecord.transacted_at)
              : null,
          }}
          onCancel={() => setEditingId(null)}
          onSubmit={(values) => handleUpdate(editingRecord.id, values)}
          isSubmitting={isUpdating}
          record={editingRecord}
        />
      )}
      <RestoreTransaction
        isOpen={!!restoreId}
        onClose={() => setRestoreId(null)}
        id={restoreId ?? ""}
        tournamentId={tournamentId}
      />
      <Dialog
        isOpen={!!confirmingDeleteId}
        onClose={() => setConfirmingDeleteId(null)}
        title="Delete Transaction"
        className="w-full max-w-sm"
        disableClose={isDeleting}
      >
        <p className="text-secondary text-sm">Are you sure you want to delete this transaction?</p>
        <div className="flex justify-end gap-2 mt-6">
          <Button
            variant="outlined"
            color="other"
            size="small"
            disabled={isDeleting}
            onClick={() => setConfirmingDeleteId(null)}
          >
            Cancel
          </Button>
          <Button
            variant="filled"
            color="danger"
            size="small"
            isLoading={isDeleting}
            onClick={async () => {
              if (!confirmingDeleteId) return;
              await handleDelete(confirmingDeleteId);
            }}
          >
            Delete
          </Button>
        </div>
      </Dialog>
    </>
  );
}
