import Link from "next/link";
import { asc } from "drizzle-orm";
import { ChevronRight } from "lucide-react";
import { PageTitle } from "@/components/admin/ui";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { formatDate } from "@/lib/format";
import { pagePaths } from "@/lib/page-paths";


// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function AdminPagesPage() {
  await requireUser();
  const pages = await getDb()
    .select({ slug: schema.pages.slug, title: schema.pages.title, lead: schema.pages.lead, updatedAt: schema.pages.updatedAt })
    .from(schema.pages)
    .orderBy(asc(schema.pages.title));

  return (
    <>
      <PageTitle title="Stranice" description="Tekstovi stranica na sajtu. Izaberite stranicu da biste promenili naslov, uvod, tekst ili sliku." />
      <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
        {pages.map((p) => (
          <li key={p.slug}>
            <Link href={`/admin/stranice/${p.slug}`} className="flex items-center gap-4 px-5 py-4 hover:bg-blossom/50">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{p.title}</p>
                <p className="truncate text-sm text-pit-muted">
                  {pagePaths[p.slug] ?? `/${p.slug}`} · izmenjeno {formatDate(p.updatedAt)}
                </p>
              </div>
              <ChevronRight aria-hidden className="size-5 shrink-0 text-pit-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
