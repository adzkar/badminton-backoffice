import { Button } from "@/components/button/Button";
import { useMessages } from "@/i18n/locale";
import { common } from "@/i18n/messages/common";

interface LoadErrorProps {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
}

/**
 * Inline feedback for a failed initial load. Keep cached results visible during refetch errors.
 * Pass the query's `isFetching` as `isRetrying` so the button shows progress and cannot be
 * clicked again while the retry is in flight.
 *
 * @example
 * <LoadError
 *   message="Could not load phases."
 *   isRetrying={phases.isFetching}
 *   onRetry={() => void phases.refetch()}
 * />
 */
export function LoadError({ message, onRetry, isRetrying = false }: LoadErrorProps) {
  const t = useMessages(common);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-default bg-secondary px-4 py-3">
      <p role="alert" className="text-sm text-secondary">
        {message}
      </p>
      <Button variant="outlined" size="small" onClick={onRetry} isLoading={isRetrying}>
        {t.retry}
      </Button>
    </div>
  );
}
