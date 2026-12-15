import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { ExternalLink, Trash2 } from "lucide-react";
import { PageTitle } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { AlbumPhotos } from "@/components/admin/album-photos";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { loadMediaMap } from "@/server/content/media-repo";
import { deleteAlbum, saveAlbum } from "../../../actions/albums";
import { AlbumForm } from "../album-form";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function EditAlbumPage({ params }: PageProps<"/admin/galerija/[id]">) {
  await requireUser();
  const albumId = Number((await params).id);
  if (!Number.isInteger(albumId)) notFound();
  const db = getDb();
  const [album] = await db.select().from(schema.albums).where(eq(schema.albums.id, albumId));
  if (!album) notFound();
  const rows = await db
    .select()
    .from(schema.albumPhotos)
    .where(eq(schema.albumPhotos.albumId, albumId))
    .orderBy(asc(schema.albumPhotos.sort), asc(schema.albumPhotos.id));
  const media = await loadMediaMap(rows.map((r) => r.mediaId));
  const photos = rows.flatMap((r) => {
    const image = media.get(r.mediaId);
    return image ? [{ id: r.id, mediaId: r.mediaId, caption: r.caption, image }] : [];
  });

  return (
    <>
      <PageTitle
        title={album.title}
        back={{ href: "/admin/galerija", label: "Galerija" }}
        action={
          <div className="flex flex-wrap gap-2">
            {album.published && (
              <a href={`/galerija/${album.slug}`} target="_blank" className="inline-flex items-center gap-2 rounded-full border-2 border-line bg-white px-4 py-2 font-semibold hover:border-leaf">
                <ExternalLink aria-hidden className="size-4" /> Pogledaj na sajtu
              </a>
            )}
            <ConfirmButton
              action={deleteAlbum.bind(null, album.id)}
              confirmText={`Obrisati album „${album.title}“? Fotografije ostaju u biblioteci slika.`}
              className="rounded-full border-2 border-cherry-soft bg-white px-4 py-2 font-semibold text-cherry-deep hover:bg-blossom"
            >
              <Trash2 aria-hidden className="size-4" /> Obriši album
            </ConfirmButton>
          </div>
        }
      />
      <AlbumPhotos albumId={album.id} photos={photos} coverId={album.coverId ?? photos[0]?.mediaId ?? null} />
      <h2 className="mt-12 mb-4 text-xl">Podaci o albumu</h2>
      <AlbumForm
        action={saveAlbum.bind(null, album.id)}
        isNew={false}
        values={{ title: album.title, slug: album.slug, description: album.description, eventDate: album.eventDate ?? "", published: album.published }}
      />
    </>
  );
}
