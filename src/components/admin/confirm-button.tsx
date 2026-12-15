"use client";

import { useTransition, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

/** Button that runs a server action, optionally after a confirmation. */
export function ConfirmButton({
  action,
  confirmText,
  children,
  className = "",
  ariaLabel,
}: {
  action: () => Promise<unknown>;
  confirmText?: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={ariaLabel}
      onClick={() => {
        if (confirmText && !window.confirm(confirmText)) return;
        startTransition(async () => {
          await action();
        });
      }}
      className={`inline-flex items-center justify-center gap-2 disabled:opacity-60 ${className}`}
    >
      {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : null}
      {children}
    </button>
  );
}
