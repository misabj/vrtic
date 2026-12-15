import Link from "next/link";
import { ContentPage } from "@/components/site/content-page";
import { CherryStage, type GrowthStage } from "@/components/site/cherry";
import { MessageForm } from "@/components/site/message-form";
import { freeSpotsLabel } from "@/lib/format";
import { pageMetadata } from "@/server/content/metadata";
import { getAgeGroups, getSettings } from "@/server/content/queries";

export function generateMetadata() {
  return pageMetadata("upis", "/upis");
}

export default async function Page() {
  const [groups, { site }] = await Promise.all([getAgeGroups(), getSettings()]);
  return (
    <ContentPage slug="upis" bodyFirst={false}>
      {site.enrollmentOpen ? (
        <>
          <h2 className="text-3xl">Slobodna mesta po grupama</h2>
          <ul className="mt-6 divide-y-2 divide-dashed divide-line rounded-[2rem] border-2 border-line bg-white px-5 sm:px-7">
            {groups.map((g, i) => (
              <li key={g.id} className="flex items-center gap-4 py-4">
                <CherryStage stage={Math.min(i, 5) as GrowthStage} className="size-10 shrink-0" />
                <div className="flex-1">
                  <Link href={`/program#${g.slug}`} className="font-semibold hover:text-cherry-deep">
                    {g.name}
                  </Link>
                  <p className="text-sm text-pit-muted">{g.ageLabel}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-right text-sm font-semibold ${
                    g.freeSpots > 0 ? "bg-leaf-soft text-leaf-deep" : "bg-line text-pit-muted"
                  }`}
                >
                  {freeSpotsLabel(g.freeSpots)}
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="rounded-2xl bg-blossom p-5 text-lg">Trenutno su sve grupe popunjene. Ostavite kontakt i javićemo vam se kad se oslobodi mesto.</p>
      )}
      <section id="poseta" className="mt-16 scroll-mt-28 rounded-[2rem] bg-blossom p-6 sm:p-8" aria-labelledby="upis-poseta">
        <h2 id="upis-poseta" className="text-3xl">Zakažite posetu</h2>
        <p className="mt-2 mb-6 text-pit-muted">Ostavite kontakt i javićemo vam se da dogovorimo termin.</p>
        <MessageForm kind="poseta" submitLabel="Pošaljite zahtev za posetu" />
      </section>
    </ContentPage>
  );
}
