"use client";

import {
  createContext,
  startTransition,
  useActionState,
  useContext,
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from "react";
import { CheckCircle2, CircleAlert, Loader2 } from "lucide-react";
import type { ActionState } from "@/app/admin/actions/types";

type Action = (state: ActionState, formData: FormData) => Promise<ActionState>;

const FormStateContext = createContext<{ state: ActionState; pending: boolean }>({ state: {}, pending: false });

/** Form bound to a server action, showing a status message and field errors. */
export function ActionForm({
  action,
  children,
  className = "",
  resetOnSuccess = false,
}: {
  action: Action;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (resetOnSuccess && state.ok && state.savedAt) formRef.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <FormStateContext value={{ state, pending }}>
      {/* Submitting via onSubmit keeps typed values: React resets forms that use the `action` prop. */}
      <form
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
          const data = new FormData(e.currentTarget, submitter);
          startTransition(() => formAction(data));
        }}
        className={className}
        noValidate
      >
        {children}
      </form>
    </FormStateContext>
  );
}

export function useFormState() {
  return useContext(FormStateContext).state;
}

export function FormStatus() {
  const state = useFormState();
  if (state.ok && state.message) {
    return (
      <p role="status" className="flex items-center gap-2 rounded-xl bg-leaf-soft px-4 py-3 text-sm font-medium text-leaf-deep">
        <CheckCircle2 aria-hidden className="size-4 shrink-0" /> {state.message}
      </p>
    );
  }
  if (state.ok === false && state.error) {
    return (
      <p role="alert" className="flex items-center gap-2 rounded-xl bg-blossom px-4 py-3 text-sm font-medium text-cherry-deep">
        <CircleAlert aria-hidden className="size-4 shrink-0" /> {state.error}
      </p>
    );
  }
  return null;
}

export function SubmitButton({ children, variant = "primary" }: { children: ReactNode; variant?: "primary" | "danger" | "secondary" }) {
  const { pending } = useContext(FormStateContext);
  const styles = {
    primary: "bg-cherry text-white hover:bg-cherry-deep",
    danger: "bg-white text-cherry-deep border-2 border-cherry-soft hover:bg-blossom",
    secondary: "bg-white border-2 border-line hover:border-leaf",
  }[variant];
  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 font-semibold transition-colors disabled:opacity-60 ${styles}`}
    >
      {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

const inputClass =
  "w-full rounded-xl border-2 border-line bg-white px-3.5 py-2.5 outline-none transition-colors focus:border-leaf aria-invalid:border-cherry";

type FieldProps = {
  label: string;
  name: string;
  hint?: string;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

export function Field({ label, name, hint, className = "", ...input }: FieldProps) {
  const id = useId();
  const error = useFormState().fieldErrors?.[name];
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-d` : undefined}
        className={inputClass}
        {...input}
      />
      <FieldNote id={`${id}-d`} error={error} hint={hint} />
    </div>
  );
}

export function TextArea({
  label,
  name,
  hint,
  className = "",
  ...input
}: { label: string; name: string; hint?: string; className?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  const error = useFormState().fieldErrors?.[name];
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-d` : undefined}
        className={inputClass}
        rows={3}
        {...input}
      />
      <FieldNote id={`${id}-d`} error={error} hint={hint} />
    </div>
  );
}

export function Checkbox({ label, name, defaultChecked, hint }: { label: string; name: string; defaultChecked?: boolean; hint?: string }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input id={id} type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-1 size-5 accent-cherry" />
      <label htmlFor={id}>
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-sm text-pit-muted">{hint}</span>}
      </label>
    </div>
  );
}

function FieldNote({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (error) {
    return (
      <p id={id} className="mt-1 text-sm text-cherry-deep">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="mt-1 text-sm text-pit-muted">
        {hint}
      </p>
    );
  }
  return null;
}
