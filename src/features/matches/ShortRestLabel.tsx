import { Chip } from "@/components/chip/Chip";

interface ShortRestLabelProps {
  /** Who is affected and by how much, from `getShortRestLabels`. */
  detail: string;
}

/**
 * Visible "Short rest" text label for a match card, with the players and minutes next to it.
 * Advisory only: it never blocks an action.
 *
 * @example
 * {shortRest && <ShortRestLabel detail={shortRest} />}
 */
export const ShortRestLabel = ({ detail }: ShortRestLabelProps) => (
  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-secondary">
    <Chip color="warning" size="sm">
      Short rest
    </Chip>
    <span className="min-w-0 wrap-anywhere">{detail}</span>
  </div>
);
