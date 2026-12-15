import { ActionForm, Field, FormStatus, SubmitButton, TextArea } from "@/components/admin/form";
import { ImagePicker } from "@/components/admin/image-picker";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import type { ActionState } from "@/app/admin/actions/types";
import type { MediaImage } from "@/lib/media";

export type GroupFormValues = {
  name: string;
  ageLabel: string;
  summary: string;
  bodyHtml: string;
  capacity: number | null;
  freeSpots: number;
  image: MediaImage | null;
};

export function GroupForm({
  action,
  values,
  isNew,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  values: GroupFormValues;
  isNew: boolean;
}) {
  return (
    <ActionForm action={action} className="grid gap-6 lg:grid-cols-[1fr_18rem]">
      <div className="space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Naziv grupe" name="name" defaultValue={values.name} required maxLength={80} />
          <Field label="Uzrast" name="ageLabel" defaultValue={values.ageLabel} required maxLength={40} hint="Na primer: 1 – 2 godine" />
        </div>
        <TextArea label="Kratak opis" name="summary" defaultValue={values.summary} maxLength={300} />
        <RichTextEditor name="bodyHtml" label="Detaljniji opis (nije obavezno)" initialHtml={values.bodyHtml} />
      </div>
      <div className="space-y-5">
        <div className="space-y-4 rounded-3xl border border-line bg-white p-5">
          <Field label="Slobodna mesta" name="freeSpots" type="number" min={0} max={100} defaultValue={values.freeSpots} />
          <Field label="Ukupno mesta" name="capacity" type="number" min={1} max={100} defaultValue={values.capacity ?? ""} hint="Nije obavezno." />
          <FormStatus />
          <SubmitButton>{isNew ? "Dodaj grupu" : "Sačuvaj izmene"}</SubmitButton>
        </div>
        <div className="rounded-3xl border border-line bg-white p-5">
          <ImagePicker name="imageId" label="Fotografija" initial={values.image} />
        </div>
      </div>
    </ActionForm>
  );
}
