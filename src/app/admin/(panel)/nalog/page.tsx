import { PageTitle } from "@/components/admin/ui";
import { ActionForm, Field, FormStatus, SubmitButton } from "@/components/admin/form";
import { requireUser } from "@/server/auth/session";
import { changeOwnPassword } from "../../actions/auth";
import { changeOwnEmail, updateOwnProfile } from "../../actions/users";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function AccountPage() {
  const me = await requireUser();
  return (
    <>
      <PageTitle title="Moj nalog" description={`Prijavljeni ste kao ${me.email}.`} />
      <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
        <ActionForm action={updateOwnProfile} className="h-fit space-y-4 rounded-3xl border border-line bg-white p-5 sm:p-6">
          <h2 className="text-xl">Ime</h2>
          <Field label="Ime i prezime" name="name" defaultValue={me.name} required maxLength={80} />
          <FormStatus />
          <SubmitButton>Sačuvaj ime</SubmitButton>
        </ActionForm>
        <ActionForm action={changeOwnEmail} className="h-fit space-y-4 rounded-3xl border border-line bg-white p-5 sm:p-6">
          <h2 className="text-xl">E-mail za prijavu</h2>
          <Field label="Nova e-mail adresa" name="email" type="email" autoComplete="username" defaultValue={me.email} required maxLength={120} />
          <Field label="Trenutna lozinka" name="current" type="password" autoComplete="current-password" required hint="Potvrda da ste vi vlasnik naloga." />
          <FormStatus />
          <SubmitButton>Promeni e-mail</SubmitButton>
        </ActionForm>
        <ActionForm action={changeOwnPassword} resetOnSuccess className="space-y-4 rounded-3xl border border-line bg-white p-5 sm:p-6">
          <h2 className="text-xl">Promena lozinke</h2>
          <Field label="Trenutna lozinka" name="current" type="password" autoComplete="current-password" required />
          <Field label="Nova lozinka" name="next" type="password" autoComplete="new-password" required minLength={10} hint="Najmanje 10 znakova." />
          <Field label="Ponovite novu lozinku" name="confirm" type="password" autoComplete="new-password" required />
          <FormStatus />
          <SubmitButton>Promeni lozinku</SubmitButton>
        </ActionForm>
      </div>
    </>
  );
}
