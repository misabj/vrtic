import { ActionForm, Checkbox, Field, FormStatus, SubmitButton, TextArea } from "@/components/admin/form";
import type { ActionState } from "@/app/admin/actions/types";

export type PriceFormValues = { name: string; audience: string; price: number | null; period: string; features: string[]; highlighted: boolean };

export function PriceForm({
  action,
  values,
  isNew,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  values: PriceFormValues;
  isNew: boolean;
}) {
  return (
    <ActionForm action={action} className="max-w-2xl space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Naziv" name="name" defaultValue={values.name} required maxLength={60} hint="Na primer: Jaslice" />
        <Field label="Za koga" name="audience" defaultValue={values.audience} maxLength={80} hint="Na primer: od 6 meseci do 3 godine" />
        <Field label="Cena (dinara)" name="price" inputMode="numeric" defaultValue={values.price ?? ""} required />
        <Field label="Period" name="period" defaultValue={values.period} maxLength={30} />
      </div>
      <TextArea
        label="Šta je uključeno"
        name="features"
        defaultValue={values.features.join("\n")}
        rows={6}
        hint="Svaka stavka u novom redu."
      />
      <Checkbox name="highlighted" label="Istakni ovu cenu" defaultChecked={values.highlighted} hint="Kartica se prikazuje u boji." />
      <FormStatus />
      <SubmitButton>{isNew ? "Dodaj cenu" : "Sačuvaj izmene"}</SubmitButton>
    </ActionForm>
  );
}
