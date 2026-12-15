"use client";

import { useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteUser, setUserRole } from "@/app/admin/actions/users";

/** Role switch and delete button for one user row; shows the server's refusal inline. */
export function UserActions({ id, name, role }: { id: number; name: string; role: "admin" | "editor" }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setError(null);
    startTransition(async () => {
      const res = await fn();
      if (!res.ok) setError(res.error ?? "Nije uspelo.");
    });
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
        <label>
          <span className="sr-only">Uloga za {name}</span>
          <select
            defaultValue={role}
            disabled={pending}
            onChange={(e) => {
              const next = e.target.value as "admin" | "editor";
              const select = e.target;
              run(async () => {
                const res = await setUserRole(id, next);
                if (!res.ok) select.value = role;
                return res;
              });
            }}
            className="rounded-lg border border-line bg-white px-2 py-1.5 text-sm"
          >
            <option value="editor">Urednik</option>
            <option value="admin">Administrator</option>
          </select>
        </label>
        <button
          type="button"
          disabled={pending}
          aria-label={`Obriši nalog ${name}`}
          onClick={() => {
            if (window.confirm(`Obrisati nalog „${name}“?`)) run(() => deleteUser(id));
          }}
          className="grid size-9 place-items-center rounded-lg border border-line text-cherry-deep hover:bg-blossom"
        >
          <Trash2 aria-hidden className="size-4" />
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-cherry-deep">
          {error}
        </p>
      )}
    </div>
  );
}
