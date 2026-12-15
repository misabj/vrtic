import { ActionForm, Checkbox, Field, FormStatus, SubmitButton, TextArea } from "@/components/admin/form";
import { ImagePicker } from "@/components/admin/image-picker";
import type { ActionState } from "@/app/admin/actions/types";
import type { MediaImage } from "@/lib/media";

export type MemberFormValues = { name: string; role: string; bio: string; visible: boolean; photo: MediaImage | null };

export function MemberForm({
  action,
  values,
  isNew,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  values: MemberFormValues;
  isNew: boolean;
}) {
  return (
    <ActionForm action={action} className="grid gap-6 lg:grid-cols-[1fr_18rem]">
      <div className="space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Ime i prezime" name="name" defaultValue={values.name} required maxLength={80} />
          <Field label="Uloga" name="role" defaultValue={values.role} required maxLength={120} hint="Na primer: vaspitačica, medicinska sestra" />
        </div>
        <TextArea label="Nekoliko reči (nije obavezno)" name="bio" defaultValue={values.bio} maxLength={400} rows={4} />
        <Checkbox name="visible" label="Prikaži na sajtu" defaultChecked={values.visible} />
      </div>
      <div className="space-y-5">
        <div className="space-y-4 rounded-3xl border border-line bg-white p-5">
          <FormStatus />
          <SubmitButton>{isNew ? "Dodaj člana tima" : "Sačuvaj izmene"}</SubmitButton>
        </div>
        <div className="rounded-3xl border border-line bg-white p-5">
          <ImagePicker name="photoId" label="Fotografija" initial={values.photo} hint="Bez fotografije prikazuju se inicijali." />
        </div>
      </div>
    </ActionForm>
  );
}
