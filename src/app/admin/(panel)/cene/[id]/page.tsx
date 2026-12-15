import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Trash2 } from "lucide-react";
import { PageTitle } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { deletePrice, savePrice } from "../../../actions/content";
import { PriceForm } from "../price-form";

function parseFeatures(json: string): string[] {
  try {
    const v: unknown = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function EditPricePage({ params }: PageProps<"/admin/cene/[id]">) {
  await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [plan] = await getDb().select().from(schema.pricePlans).where(eq(schema.pricePlans.id, id));
  if (!plan) notFound();

  return (
    <>
      <PageTitle
        title={plan.name}
        back={{ href: "/admin/cene", label: "Sve cene" }}
        action={
          <ConfirmButton
            action={deletePrice.bind(null, plan.id)}
            confirmText={`Obrisati cenu „${plan.name}“?`}
            className="rounded-full border-2 border-cherry-soft bg-white px-4 py-2 font-semibold text-cherry-deep hover:bg-blossom"
          >
            <Trash2 aria-hidden className="size-4" /> Obriši
          </ConfirmButton>
        }
      />
      <PriceForm
        action={savePrice.bind(null, plan.id)}
        isNew={false}
        values={{
          name: plan.name,
          audience: plan.audience,
          price: plan.price,
          period: plan.period,
          features: parseFeatures(plan.features),
          highlighted: plan.highlighted,
        }}
      />
    </>
  );
}
