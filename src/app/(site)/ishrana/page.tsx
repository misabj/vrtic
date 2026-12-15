import { UtensilsCrossed } from "lucide-react";
import { ContentPage } from "@/components/site/content-page";
import { pageMetadata } from "@/server/content/metadata";
import { getSettings } from "@/server/content/queries";

export function generateMetadata() {
  return pageMetadata("ishrana", "/ishrana");
}

export default async function Page() {
  const { meals } = await getSettings();
  return (
    <ContentPage
      slug="ishrana"
      aside={
        meals.items.length > 0 ? (
          <div className="rounded-[2rem] bg-leaf-soft p-6">
            <h2 className="flex items-center gap-2 text-2xl">
              <UtensilsCrossed aria-hidden className="size-6 text-leaf" /> Vreme obroka
            </h2>
            <dl className="mt-4 divide-y divide-leaf/15">
              {meals.items.map((m) => (
                <div key={m.label} className="flex justify-between gap-4 py-3">
                  <dt className="font-semibold">{m.label}</dt>
                  <dd className="text-right text-pit-muted tabular-nums">{m.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : undefined
      }
    />
  );
}
