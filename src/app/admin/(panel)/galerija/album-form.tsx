"use client";

import { ActionForm, Checkbox, Field, FormStatus, SubmitButton, TextArea } from "@/components/admin/form";
import type { ActionState } from "../../actions/types";

export function AlbumForm({
  action,
  values,
  isNew,
}: {
  action: (s: ActionState, f: FormData) => Promise<ActionState>;
  values: { title: string; slug: string; description: string; eventDate: string; published: boolean };
  isNew: boolean;
}) {
  return (
    <ActionForm action={action} className="grid gap-4 rounded-3xl border border-line bg-white p-5 sm:grid-cols-2 sm:p-6">
      <Field label="Naziv albuma" name="title" defaultValue={values.title} required className="sm:col-span-2" />
      <TextArea label="Opis" name="description" defaultValue={values.description} className="sm:col-span-2" maxLength={500} />
      <Field label="Datum događaja" name="eventDate" type="date" defaultValue={values.eventDate} hint="Nije obavezno." />
      <Field label="Adresa (URL)" name="slug" defaultValue={values.slug} hint="Prazno: pravi se iz naziva." />
      <div className="sm:col-span-2">
        <Checkbox name="published" label="Vidljiv na sajtu" defaultChecked={values.published} />
      </div>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
        <SubmitButton>{isNew ? "Napravi album" : "Sačuvaj"}</SubmitButton>
        <FormStatus />
      </div>
    </ActionForm>
  );
}
