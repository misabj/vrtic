import { asc } from "drizzle-orm";
import { PageTitle, StatusPill } from "@/components/admin/ui";
import { ActionForm, Field, FormStatus, SubmitButton } from "@/components/admin/form";
import { UserActions } from "@/components/admin/user-actions";
import { requireAdmin } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { formatDateTime } from "@/lib/format";
import { createUser, resetUserPassword } from "../../actions/users";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function AdminUsersPage() {
  const me = await requireAdmin();
  const users = await getDb()
    .select({ id: schema.users.id, name: schema.users.name, email: schema.users.email, role: schema.users.role, lastLoginAt: schema.users.lastLoginAt })
    .from(schema.users)
    .orderBy(asc(schema.users.name));

  return (
    <>
      <PageTitle
        title="Korisnici"
        description="Ko može da uređuje sajt. Urednik menja sadržaj, administrator još i upravlja nalozima."
      />
      <div className="grid gap-8 xl:grid-cols-[1fr_22rem]">
        <ul className="space-y-3">
          {users.map((u) => (
            <li key={u.id} className="rounded-3xl border border-line bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">
                    {u.name} {u.id === me.id && <StatusPill on onLabel="Vi" offLabel="" />}
                  </p>
                  <p className="truncate text-sm text-pit-muted">{u.email}</p>
                  <p className="text-xs text-pit-muted">
                    {u.lastLoginAt ? `Poslednja prijava ${formatDateTime(u.lastLoginAt)}` : "Još se nije prijavio/la"}
                  </p>
                </div>
                {u.id !== me.id && <UserActions id={u.id} name={u.name} role={u.role} />}
              </div>
              {u.id !== me.id && (
                <details className="mt-3 border-t border-line pt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-cherry-deep">Postavi novu lozinku</summary>
                  <ActionForm action={resetUserPassword.bind(null, u.id)} resetOnSuccess className="mt-3 flex flex-wrap items-end gap-3">
                    <Field label="Nova lozinka" name="password" type="text" autoComplete="off" minLength={10} className="min-w-56 flex-1" hint="Najmanje 10 znakova. Korisnik će biti odjavljen." />
                    <SubmitButton variant="secondary">Postavi</SubmitButton>
                    <div className="basis-full">
                      <FormStatus />
                    </div>
                  </ActionForm>
                </details>
              )}
            </li>
          ))}
        </ul>
        <ActionForm action={createUser} resetOnSuccess className="h-fit space-y-4 rounded-3xl border border-line bg-white p-5">
          <h2 className="text-xl">Novi korisnik</h2>
          <Field label="Ime" name="name" required maxLength={80} />
          <Field label="E-mail" name="email" type="email" required maxLength={120} autoComplete="off" />
          <div>
            <label htmlFor="new-user-role" className="mb-1 block text-sm font-semibold">
              Uloga
            </label>
            <select id="new-user-role" name="role" defaultValue="editor" className="w-full rounded-xl border-2 border-line bg-white px-3.5 py-2.5">
              <option value="editor">Urednik</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
          <Field label="Početna lozinka" name="password" type="text" required minLength={10} autoComplete="off" hint="Najmanje 10 znakova. Osoba je posle može promeniti u delu Moj nalog." />
          <FormStatus />
          <SubmitButton>Napravi nalog</SubmitButton>
        </ActionForm>
      </div>
    </>
  );
}
