"use client";

import { ActionForm, Checkbox, Field, FormStatus, SubmitButton, TextArea } from "./form";
import { ImagePicker } from "./image-picker";
import { RichTextEditor } from "./rich-text-editor";
import type { ActionState } from "@/app/admin/actions/types";
import type { MediaImage } from "@/lib/media";

export type PostFormValues = {
  title: string;
  slug: string;
  excerpt: string;
  bodyHtml: string;
  published: boolean;
  publishedAt: string;
  cover: MediaImage | null;
};

export function PostForm({
  action,
  values,
  isNew,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  values: PostFormValues;
  isNew: boolean;
}) {
  return (
    <ActionForm action={action} className="grid gap-6 lg:grid-cols-[1fr_18rem]">
      <div className="space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-6">
        <Field label="Naslov" name="title" defaultValue={values.title} required maxLength={140} />
        <TextArea
          label="Kratak opis"
          name="excerpt"
          defaultValue={values.excerpt}
          maxLength={300}
          hint="Prikazuje se u listi vesti. Ako ostane prazno, uzima se početak teksta."
        />
        <RichTextEditor name="bodyHtml" label="Tekst vesti" initialHtml={values.bodyHtml} />
      </div>
      <div className="space-y-5">
        <div className="space-y-4 rounded-3xl border border-line bg-white p-5">
          <Checkbox name="published" label="Objavljeno" defaultChecked={values.published} hint="Nacrt se ne vidi na sajtu." />
          <Field label="Datum objave" name="publishedAt" type="date" defaultValue={values.publishedAt} />
          <FormStatus />
          <SubmitButton>{isNew ? "Sačuvaj vest" : "Sačuvaj izmene"}</SubmitButton>
        </div>
        <div className="rounded-3xl border border-line bg-white p-5">
          <ImagePicker name="coverId" label="Naslovna fotografija" initial={values.cover} />
        </div>
        <div className="rounded-3xl border border-line bg-white p-5">
          <Field
            label="Adresa (URL)"
            name="slug"
            defaultValue={values.slug}
            hint="Ostavite prazno da se napravi iz naslova."
            pattern="[a-z0-9-]*"
          />
        </div>
      </div>
    </ActionForm>
  );
}
