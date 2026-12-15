import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, RichText } from "@/components/site/blocks";
import { GrowthPath } from "@/components/site/growth-path";
import { CherryStage, type GrowthStage } from "@/components/site/cherry";
import { Picture } from "@/components/site/picture";
import { freeSpotsLabel } from "@/lib/format";
import { pageMetadata } from "@/server/content/metadata";
import { getAgeGroups, getPage, getSettings } from "@/server/content/queries";

export function generateMetadata() {
  return pageMetadata("program", "/program");
}

export default async function ProgramPage() {
  const [page, groups, settings] = await Promise.all([getPage("program"), getAgeGroups(), getSettings()]);
  if (!page) notFound();
  const showSpots = settings.site.enrollmentOpen;

  return (
    <>
      <PageHeader title={page.title} lead={page.lead} />
      <section className="container-page py-14" aria-label="Uzrasne grupe">
        <GrowthPath groups={groups} showSpots={showSpots} />
      </section>

      <div className="container-page space-y-20 pb-20 md:space-y-28">
        {groups.map((g, i) => (
          <section key={g.id} id={g.slug} className="scroll-mt-28" aria-labelledby={`${g.slug}-naslov`}>
            <div className={`grid items-start gap-8 lg:grid-cols-2 lg:gap-16 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
              <div className="relative">
                <div className="aspect-[4/3] overflow-hidden rounded-[var(--radius-blob)] bg-blossom">
                  {g.image && <Picture image={g.image} sizes="(min-width: 1024px) 540px, 92vw" fill />}
                </div>
                <span className="absolute -bottom-6 left-6 flex size-20 items-center justify-center rounded-full border-4 border-paper bg-white shadow-md">
                  <CherryStage stage={Math.min(i, 5) as GrowthStage} className="size-14" />
                </span>
              </div>
              <div>
                <p className="font-semibold text-cherry-deep">{g.ageLabel}</p>
                <h2 id={`${g.slug}-naslov`} className="mt-1 text-3xl sm:text-4xl">
                  {g.name}
                </h2>
                {g.summary && <p className="mt-4 text-lg font-medium">{g.summary}</p>}
                <RichText html={g.bodyHtml} className="mt-5 text-pit-muted" />
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {showSpots && (
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-semibold ${
                        g.freeSpots > 0 ? "bg-leaf-soft text-leaf-deep" : "bg-line text-pit-muted"
                      }`}
                    >
                      {freeSpotsLabel(g.freeSpots)}
                    </span>
                  )}
                  {g.capacity && (
                    <span className="rounded-full bg-danube px-3 py-1 text-sm font-semibold text-danube-deep">
                      Najviše {g.capacity} dece u grupi
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>

      {page.bodyHtml && (
        <section className="bg-leaf-soft">
          <div className="container-page grid gap-10 py-16 md:py-20 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 className="text-3xl sm:text-4xl">Kako učimo</h2>
              <Link href="/kontakt#poseta" className="btn btn-primary mt-6">
                Zakažite posetu
              </Link>
            </div>
            <RichText html={page.bodyHtml} />
          </div>
        </section>
      )}
    </>
  );
}
