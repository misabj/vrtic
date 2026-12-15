import type { Metadata } from "next";
import { Logo } from "@/components/site/cherry";
import { ActionForm, Field, FormStatus, SubmitButton } from "@/components/admin/form";
import { login } from "../actions/auth";

export const metadata: Metadata = { title: "Prijava" };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-5">
      <div className="w-full max-w-sm rounded-[2rem] bg-white p-8 shadow-[0_20px_60px_-30px_rgba(52,18,28,0.35)]">
        <Logo className="h-20 w-auto" />
        <h1 className="mt-6 text-2xl">Prijava za administraciju</h1>
        <ActionForm action={login} className="mt-6 space-y-4">
          <Field label="Email" name="email" type="email" autoComplete="username" required autoFocus />
          <Field label="Lozinka" name="password" type="password" autoComplete="current-password" required />
          <FormStatus />
          <SubmitButton>Prijavi se</SubmitButton>
        </ActionForm>
      </div>
    </main>
  );
}
