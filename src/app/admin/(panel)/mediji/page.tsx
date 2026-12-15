import { count, desc, like, or } from "drizzle-orm";
import { Search } from "lucide-react";
import { EmptyState, PageTitle, Pagination, pageParam, textParam } from "@/components/admin/ui";
import { MediaGrid, MediaUploader } from "@/components/admin/media-library";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { toMediaImage } from "@/lib/media";

const PAGE_SIZE = 30;

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function AdminMediaPage({ searchParams }: PageProps<"/admin/mediji">) {
  await requireUser();
  const sp = await searchParams;
  const page = pageParam(sp.strana);
  const q = textParam(sp.q);
  const db = getDb();
  const where = q ? or(like(schema.media.alt, `%${q}%`), like(schema.media.originalName, `%${q}%`)) : undefined;
  const [[total], rows] = await Promise.all([
    db.select({ n: count() }).from(schema.media).where(where),
    db
      .select()
      .from(schema.media)
      .where(where)
      .orderBy(desc(schema.media.createdAt), desc(schema.media.id))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
  ]);
  const items = rows.flatMap((r) => {
    const img = toMediaImage(r);
    return img ? [{ ...img, name: r.originalName, bytes: r.bytes }] : [];
  });

  return (
    <>
      <PageTitle title="Slike" description="Sve otpremljene slike. Opis slike pomaže slepim osobama i Google pretrazi." />
      <div className="space-y-6">
        <MediaUploader />
        <form className="flex max-w-md gap-2" role="search">
          <label className="relative flex-1">
            <span className="sr-only">Pretraga slika</span>
            <Search aria-hidden className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-pit-muted" />
            <input name="q" defaultValue={q} placeholder="Pretraži po opisu ili nazivu" className="w-full rounded-full border-2 border-line bg-white py-2 pl-9 pr-4 outline-none focus:border-leaf" />
          </label>
          <button className="rounded-full border-2 border-line bg-white px-4 font-semibold hover:border-leaf">Traži</button>
        </form>
        {items.length === 0 ? (
          <EmptyState title={q ? "Nema slika za ovu pretragu" : "Još nema slika"} text={q ? "Pokušajte drugu reč." : "Dodajte prve slike dugmetom iznad."} />
        ) : (
          <>
            <p className="text-sm text-pit-muted">Ukupno slika: {total.n}</p>
            <MediaGrid items={items} />
            <Pagination page={page} pageCount={Math.ceil(total.n / PAGE_SIZE)} basePath="/admin/mediji" params={{ q }} />
          </>
        )}
      </div>
    </>
  );
}
