import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/blocks";
import { Picture } from "@/components/site/picture";
import { formatDate, plural } from "@/lib/format";
import { pageMetadata } from "@/server/content/metadata";
import { getAlbums, getPage } from "@/server/content/queries";

export function generateMetadata() {
  return pageMetadata("galerija", "/galerija");
}

export default async function GalleryPage() {
  const [page, albums] = await Promise.all([getPage("galerija"), getAlbums()]);
  if (!page) notFound();
  return (
    <>
      <PageHeader title={page.title} lead={page.lead} />
      <div className="container-page py-14 md:py-20">
        {albums.length === 0 ? (
          <p className="text-lg text-pit-muted">Fotografije uskoro stižu.</p>
        ) : (
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album) => (
              <li key={album.id} className="group relative">
                <div className="relative aspect-[4/3]">
                  <div className="absolute inset-0 translate-x-2 translate-y-2 rotate-2 rounded-3xl bg-cherry-soft" aria-hidden />
                  <div className="relative h-full overflow-hidden rounded-3xl bg-blossom">
                    {album.cover && (
                      <Picture
                        image={album.cover}
                        sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 92vw"
                        fill
                        className="transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    )}
                  </div>
                </div>
                <h2 className="mt-5 text-2xl">
                  <Link href={`/galerija/${album.slug}`} className="after:absolute after:inset-0 group-hover:text-cherry-deep">
                    {album.title}
                  </Link>
                </h2>
                <p className="mt-1 text-pit-muted">
                  {album.photoCount} {plural(album.photoCount, "fotografija", "fotografije", "fotografija")}
                  {album.eventDate && <>, {formatDate(album.eventDate)}</>}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
