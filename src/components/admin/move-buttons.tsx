import { ArrowDown, ArrowUp } from "lucide-react";
import { ConfirmButton } from "./confirm-button";

const btn = "size-9 rounded-lg border border-line bg-white hover:bg-blossom";

/** Up/down buttons for ordered lists; the edge buttons are left out instead of doing nothing. */
export function MoveButtons({
  index,
  total,
  onUp,
  onDown,
}: {
  index: number;
  total: number;
  onUp: () => Promise<unknown>;
  onDown: () => Promise<unknown>;
}) {
  return (
    <div className="flex gap-1">
      {index > 0 ? (
        <ConfirmButton action={onUp} ariaLabel="Pomeri gore" className={btn}>
          <ArrowUp aria-hidden className="size-4" />
        </ConfirmButton>
      ) : (
        <span className="size-9" />
      )}
      {index < total - 1 ? (
        <ConfirmButton action={onDown} ariaLabel="Pomeri dole" className={btn}>
          <ArrowDown aria-hidden className="size-4" />
        </ConfirmButton>
      ) : (
        <span className="size-9" />
      )}
    </div>
  );
}
