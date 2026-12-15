import Link from "next/link";
import { and, asc, count, desc, eq, like, type SQL } from "drizzle-orm";
import { Plus, Search } from "lucide-react";
import { EmptyState, PageTitle, Pagination, PrimaryLink, StatusPill, pageParam, textParam } from "@/components/admin/ui";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { formatDate } from "@/lib/format";

const PAGE_SIZE = 15;
const sorts = {
  novije: [desc(schema.posts.publishedAt), desc(schema.posts.id)],
  starije: [asc(schema.posts.publishedAt), asc(schema.posts.id)],
  naslov: [asc(schema.posts.title)],
} as const;

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function PostsPage({ searchParams }: PageProps<"/admin/vesti">) {
  await requireUser();
  const sp = await searchParams;
  const q = textParam(sp.q);
  const status = textParam(sp.status);
  const sort = (textParam(sp.sort) || "novije") as keyof typeof sorts;
  const page = pageParam(sp.strana);

  const where: SQL[] = [];
  if (q) where.push(like(schema.posts.title, `%${q}%`));
  if (status === "objavljene") where.push(eq(schema.posts.published, true));
  if (status === "nacrti") where.push(eq(schema.posts.published, false));
  const condition = where.length ? and(...where) : undefined;
  const db = getDb();
  const [[total], rows] = await Promise.all([
    db.select({ n: count() }).from(schema.posts).where(condition),
    db
      .select({ id: schema.posts.id, title: schema.posts.title, published: schema.posts.published, publishedAt: schema.posts.publishedAt, slug: schema.posts.slug })
      .from(schema.posts)
      .where(condition)
      .orderBy(...(sorts[sort] ?? sorts.novije))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
  ]);

  return (
    <>
      <PageTitle
        title="Vesti"
        description="Novosti, dešavanja i obaveštenja za roditelje."
        action={
          <PrimaryLink href="/admin/vesti/nova">
            <Plus aria-hidden className="size-4" /> Nova vest
          </PrimaryLink>
        }
      />
      <form className="mb-5 flex flex-col gap-3 sm:flex-row" role="search">
        <div className="relative flex-1">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-pit-muted" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Pretraga po naslovu…"
            aria-label="Pretraga po naslovu"
            className="w-full rounded-full border-2 border-line bg-white py-2 pr-4 pl-9 outline-none focus:border-leaf"
          />
        </div>
        <select name="status" defaultValue={status} aria-label="Status" className="rounded-full border-2 border-line bg-white px-4 py-2">
          <option value="">Sve vesti</option>
          <option value="objavljene">Objavljene</option>
          <option value="nacrti">Nacrti</option>
        </select>
        <select name="sort" defaultValue={sort} aria-label="Redosled" className="rounded-full border-2 border-line bg-white px-4 py-2">
          <option value="novije">Najnovije prvo</option>
          <option value="starije">Najstarije prvo</option>
          <option value="naslov">Po naslovu</option>
        </select>
        <button type="submit" className="rounded-full bg-pit px-5 py-2 font-semibold text-white">
          Primeni
        </button>
      </form>

      {rows.length === 0 ? (
        <EmptyState
          title={q || status ? "Nema rezultata" : "Još nema vesti"}
          text={q || status ? "Promenite pretragu ili filter." : "Napišite prvu vest za roditelje."}
          action={!q && !status ? <PrimaryLink href="/admin/vesti/nova">Nova vest</PrimaryLink> : undefined}
        />
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-line bg-white">
          <table className="w-full text-left">
            <thead className="border-b border-line text-sm text-pit-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Naslov</th>
                <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                <th scope="col" className="px-5 py-3 font-semibold whitespace-nowrap">Datum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-blossom/40">
                  <td className="px-5 py-3">
                    <Link href={`/admin/vesti/${p.id}`} className="font-semibold hover:text-cherry-deep hover:underline">
                      {p.title}
                    </Link>
                  </td>
                  <td className="px-5 py-3">
                    <StatusPill on={p.published} onLabel="Objavljeno" offLabel="Nacrt" />
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-pit-muted">{formatDate(p.publishedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pageCount={Math.max(1, Math.ceil(total.n / PAGE_SIZE))} basePath="/admin/vesti" params={{ q, status, sort }} />
    </>
  );
}
