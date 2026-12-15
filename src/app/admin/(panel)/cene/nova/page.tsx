import { PageTitle } from "@/components/admin/ui";
import { requireUser } from "@/server/auth/session";
import { savePrice } from "../../../actions/content";
import { PriceForm } from "../price-form";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function NewPricePage() {
  await requireUser();
  return (
    <>
      <PageTitle title="Nova cena" back={{ href: "/admin/cene", label: "Sve cene" }} />
      <PriceForm
        action={savePrice.bind(null, null)}
        isNew
        values={{ name: "", audience: "", price: null, period: "mesečno", features: [], highlighted: false }}
      />
    </>
  );
}
