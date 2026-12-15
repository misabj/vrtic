import Link from "next/link";
import { asc } from "drizzle-orm";
import { Pencil, Plus } from "lucide-react";
import { PageTitle, PrimaryLink, EmptyState } from "@/components/admin/ui";
import { ActionForm, Checkbox, FormStatus, SubmitButton } from "@/components/admin/form";
import { MoveButtons } from "@/components/admin/move-buttons";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { readSettings } from "@/server/content/queries";
import { freeSpotsLabel } from "@/lib/format";
import { moveItem, saveFreeSpots } from "../../actions/content";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function AdminGroupsPage() {
  await requireUser();
  const [groups, settings] = await Promise.all([
    getDb().select().from(schema.ageGroups).orderBy(asc(schema.ageGroups.sort), asc(schema.ageGroups.id)),
    readSettings(),
  ]);

  return (
    <>
      <PageTitle
        title="Grupe i upis"
        description="Slobodna mesta se prikazuju na početnoj strani i na stranici Upis. Promenite brojeve i sačuvajte."
        action={
          <PrimaryLink href="/admin/grupe/nova">
            <Plus aria-hidden className="size-4" /> Nova grupa
          </PrimaryLink>
        }
      />
      {groups.length === 0 ? (
        <EmptyState title="Još nema grupa" action={<PrimaryLink href="/admin/grupe/nova">Nova grupa</PrimaryLink>} />
      ) : (
        <ActionForm action={saveFreeSpots} className="space-y-5">
          <div className="rounded-3xl border border-line bg-white p-5">
            <Checkbox
              name="enrollmentOpen"
              label="Upis je otvoren"
              defaultChecked={settings.site.enrollmentOpen}
              hint="Kada je isključeno, na sajtu piše da trenutno nema upisa."
            />
          </div>
          <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
            {groups.map((g, i) => (
              <li key={g.id} className="flex flex-wrap items-center gap-4 px-4 py-3 sm:flex-nowrap">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{g.name}</p>
                  <p className="text-sm text-pit-muted">
                    {g.ageLabel} · {freeSpotsLabel(g.freeSpots)}
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm font-semibold">
                  Slobodno
                  <input
                    type="number"
                    name={`spots-${g.id}`}
                    min={0}
                    max={100}
                    defaultValue={g.freeSpots}
                    aria-label={`Slobodna mesta, ${g.name}`}
                    className="w-20 rounded-xl border-2 border-line px-3 py-2 text-center outline-none focus:border-leaf"
                  />
                </label>
                <Link
                  href={`/admin/grupe/${g.id}`}
                  aria-label={`Izmeni grupu ${g.name}`}
                  className="inline-flex size-9 items-center justify-center rounded-lg border border-line hover:bg-blossom"
                >
                  <Pencil aria-hidden className="size-4" />
                </Link>
                <MoveButtons
                  index={i}
                  total={groups.length}
                  onUp={moveItem.bind(null, "groups", g.id, -1)}
                  onDown={moveItem.bind(null, "groups", g.id, 1)}
                />
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-4">
            <SubmitButton>Sačuvaj slobodna mesta</SubmitButton>
            <FormStatus />
          </div>
        </ActionForm>
      )}
    </>
  );
}
