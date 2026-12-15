import Link from "next/link";
import { asc, count } from "drizzle-orm";
import { Plus } from "lucide-react";
import { EmptyState, PageTitle, PrimaryLink, StatusPill } from "@/components/admin/ui";
import { MoveButtons } from "@/components/admin/move-buttons";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { loadMediaMap } from "@/server/content/media-repo";
import { formatDate } from "@/lib/format";
import { moveAlbum } from "../../actions/albums";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function AdminGalleryPage() {
  await requireUser();
  const db = getDb();
  const albums = await db.select().from(schema.albums).orderBy(asc(schema.albums.sort), asc(schema.albums.id));
  const counts = await db.select({ albumId: schema.albumPhotos.albumId, n: count() }).from(schema.albumPhotos).groupBy(schema.albumPhotos.albumId);
  const firsts = await db.select({ albumId: schema.albumPhotos.albumId, mediaId: schema.albumPhotos.mediaId }).from(schema.albumPhotos).orderBy(asc(schema.albumPhotos.sort));
  const firstMap = new Map<number, number>();
  for (const f of firsts) if (!firstMap.has(f.albumId)) firstMap.set(f.albumId, f.mediaId);
  const countMap = new Map(counts.map((c) => [c.albumId, c.n]));
  const covers = await loadMediaMap(albums.map((a) => a.coverId ?? firstMap.get(a.id)));

  return (
    <>
      <PageTitle
        title="Galerija"
        description="Albumi sa fotografijama. Redosled ovde je redosled na sajtu."
        action={
          <PrimaryLink href="/admin/galerija/novi">
            <Plus aria-hidden className="size-4" /> Novi album
          </PrimaryLink>
        }
      />
      {albums.length === 0 ? (
        <EmptyState title="Još nema albuma" text="Napravite album, pa u njega dodajte fotografije." action={<PrimaryLink href="/admin/galerija/novi">Novi album</PrimaryLink>} />
      ) : (
        <ul className="space-y-3">
          {albums.map((a, i) => {
            const cover = covers.get(a.coverId ?? firstMap.get(a.id) ?? -1);
            return (
              <li key={a.id} className="flex items-center gap-4 rounded-3xl border border-line bg-white p-3 pr-4">
                <div className="size-20 shrink-0 overflow-hidden rounded-2xl bg-blossom">
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                  {cover && <img src={cover.src} srcSet={cover.srcSet} sizes="80px" alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/galerija/${a.id}`} className="font-semibold hover:text-cherry-deep hover:underline">
                    {a.title}
                  </Link>
                  <p className="text-sm text-pit-muted">
                    {countMap.get(a.id) ?? 0} fotografija{a.eventDate ? `, ${formatDate(a.eventDate)}` : ""}
                  </p>
                  <div className="mt-1">
                    <StatusPill on={a.published} onLabel="Vidljiv" offLabel="Sakriven" />
                  </div>
                </div>
                <MoveButtons index={i} total={albums.length} onUp={moveAlbum.bind(null, a.id, -1)} onDown={moveAlbum.bind(null, a.id, 1)} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
