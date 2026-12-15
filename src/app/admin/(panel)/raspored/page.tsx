import { asc } from "drizzle-orm";
import { PageTitle } from "@/components/admin/ui";
import { ActionForm, FormStatus, SubmitButton } from "@/components/admin/form";
import { RowsEditor } from "@/components/admin/rows-editor";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { saveSchedule } from "../../actions/content";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function AdminSchedulePage() {
  await requireUser();
  const items = await getDb().select().from(schema.scheduleItems).orderBy(asc(schema.scheduleItems.sort), asc(schema.scheduleItems.id));

  return (
    <>
      <PageTitle title="Dnevni raspored" description="Raspored dana koji se prikazuje na početnoj strani i na stranici Dnevni ritam." />
      <ActionForm action={saveSchedule} className="space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-6">
        <RowsEditor
          addLabel="Dodaj aktivnost"
          columns={[
            { name: "time", label: "Vreme", placeholder: "7.00 – 8.30", width: "9rem", maxLength: 20 },
            { name: "title", label: "Aktivnost", placeholder: "Doručak", maxLength: 80 },
            { name: "note", label: "Napomena", placeholder: "Nije obavezno", maxLength: 160 },
          ]}
          initial={items.map((i) => ({ time: i.time, title: i.title, note: i.note }))}
        />
        <div className="flex flex-wrap items-center gap-4 border-t border-line pt-5">
          <SubmitButton>Sačuvaj raspored</SubmitButton>
          <FormStatus />
        </div>
      </ActionForm>
    </>
  );
}
