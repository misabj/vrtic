"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { submitMessage, type MessageFormState } from "@/app/actions/messages";

const initialState: MessageFormState = { status: "idle" };

type Props = { kind: "kontakt" | "poseta"; submitLabel: string };

export function MessageForm({ kind, submitLabel }: Props) {
  const [state, action, pending] = useActionState(submitMessage, initialState);
  // Time the form was shown, set after mount (spam check: bots submit instantly).
  const startedAtRef = useRef<HTMLInputElement>(null);
  const shownAt = useRef(0);
  useEffect(() => {
    if (!shownAt.current) shownAt.current = Date.now();
    if (startedAtRef.current) startedAtRef.current.value = String(shownAt.current);
  });
  const errors = state.fieldErrors ?? {};
  const values = state.values ?? {};
  const uid = useId();

  if (state.status === "success") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-3xl bg-leaf-soft p-6 text-leaf-deep">
        <CheckCircle2 aria-hidden className="mt-0.5 size-6 shrink-0" />
        <p className="font-medium">{state.message}</p>
      </div>
    );
  }

  return (
    <form key={state.attempt ?? 0} action={action} noValidate className="relative grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="kind" value={kind} />
      <input ref={startedAtRef} type="hidden" name="startedAt" defaultValue="0" />
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Ne popunjavajte ovo polje
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Field uid={uid} label="Ime i prezime" name="name" defaultValue={values.name} error={errors.name} autoComplete="name" required className="sm:col-span-2" />
      <Field uid={uid} label="Telefon" name="phone" type="tel" defaultValue={values.phone} error={errors.phone} autoComplete="tel" inputMode="tel" />
      <Field uid={uid} label="Email" name="email" type="email" defaultValue={values.email} error={errors.email} autoComplete="email" />
      {kind === "poseta" && (
        <>
          <Field uid={uid} label="Uzrast deteta" name="childAge" placeholder="npr. 2 godine" defaultValue={values.childAge} error={errors.childAge} />
          <Field uid={uid} label="Kada vam odgovara?" name="preferredDate" placeholder="npr. utorak posle 16h" defaultValue={values.preferredDate} error={errors.preferredDate} />
        </>
      )}
      <div className="sm:col-span-2">
        <label htmlFor={`${uid}-body`} className="mb-1.5 block font-medium">
          {kind === "poseta" ? "Napomena (nije obavezno)" : "Poruka"}
        </label>
        <textarea
          id={`${uid}-body`}
          name="body"
          defaultValue={values.body}
          rows={kind === "poseta" ? 3 : 5}
          aria-invalid={errors.body ? true : undefined}
          aria-describedby={errors.body ? `${uid}-body-error` : undefined}
          className="w-full rounded-2xl border-2 border-line bg-white px-4 py-3 transition-colors outline-none focus:border-leaf aria-invalid:border-cherry"
        />
        {errors.body && (
          <p id={`${uid}-body-error`} className="mt-1 text-sm text-cherry-deep">
            {errors.body}
          </p>
        )}
      </div>

      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-2xl bg-blossom px-4 py-3 text-cherry-deep sm:col-span-2">
          {state.message}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          {pending ? "Šaljem…" : submitLabel}
        </button>
        <p className="text-sm text-pit-muted">Podatke koristimo samo da bismo vam odgovorili.</p>
      </div>
    </form>
  );
}

function Field({
  uid,
  label,
  name,
  error,
  className = "",
  ...input
}: { uid: string; label: string; name: string; error?: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `${uid}-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="h-12 w-full rounded-2xl border-2 border-line bg-white px-4 transition-colors outline-none focus:border-leaf aria-invalid:border-cherry"
        {...input}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-cherry-deep">
          {error}
        </p>
      )}
    </div>
  );
}
