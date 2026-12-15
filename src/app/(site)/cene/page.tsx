import Link from "next/link";
import { Check } from "lucide-react";
import { ContentPage } from "@/components/site/content-page";
import { formatPrice } from "@/lib/format";
import { pageMetadata } from "@/server/content/metadata";
import { getPrices } from "@/server/content/queries";

export function generateMetadata() {
  return pageMetadata("cene", "/cene");
}

export default async function Page() {
  const prices = await getPrices();
  return (
    <ContentPage slug="cene" bodyFirst={false}>
      <ul className="grid gap-6 lg:grid-cols-3">
        {prices.map((plan) => (
          <li
            key={plan.id}
            className={`flex flex-col rounded-[2rem] p-7 ${
              plan.highlighted ? "bg-cherry text-white shadow-[0_24px_50px_-24px_rgba(142,16,39,0.7)]" : "border-2 border-line bg-white"
            }`}
          >
            <h2 className={`text-2xl ${plan.highlighted ? "text-white" : ""}`}>{plan.name}</h2>
            {plan.audience && <p className={plan.highlighted ? "text-white/80" : "text-pit-muted"}>{plan.audience}</p>}
            <p className="mt-6 flex items-baseline gap-2">
              <span className="font-display text-5xl font-extrabold tabular-nums">{formatPrice(plan.price)}</span>
              <span className={plan.highlighted ? "text-white/80" : "text-pit-muted"}>din {plan.period}</span>
            </p>
            <ul className="mt-6 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <Check
                    aria-hidden
                    strokeWidth={3}
                    className={`mt-1 size-4 shrink-0 ${plan.highlighted ? "text-cherry-soft" : "text-leaf"}`}
                  />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="mt-8 rounded-2xl bg-leaf-soft p-5 text-leaf-deep">
        Vrtić je verifikovan, pa možete ostvariti <Link href="/subvencija" className="font-semibold underline underline-offset-2">subvenciju Grada Beograda</Link>.
      </p>
    </ContentPage>
  );
}
