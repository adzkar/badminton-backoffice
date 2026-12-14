import { Button } from "@/components/button/Button";

interface LoadErrorProps {
  message: string;
  onRetry: () => void;
}

/**
 * Inline feedback for a failed initial load. Keep cached results visible during refetch errors.
 *
 * @example
 * <LoadError message="Could not load phases." onRetry={() => void phases.refetch()} />
 */
export function LoadError({ message, onRetry }: LoadErrorProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-default bg-secondary px-4 py-3">
      <p role="alert" className="text-sm text-secondary">
        {message}
      </p>
      <Button variant="outlined" size="small" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}
