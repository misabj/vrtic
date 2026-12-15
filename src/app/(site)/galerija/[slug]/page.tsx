import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LightboxGallery } from "@/components/site/lightbox-gallery";
import { formatDate } from "@/lib/format";
import { getAlbum, getAlbums } from "@/server/content/queries";

export async function generateStaticParams() {
  const albums = await getAlbums();
  return albums.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/galerija/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const album = await getAlbum(slug);
  if (!album) return {};
  return {
    title: album.title,
    description: album.description || `Fotografije iz vrtića Mala višnja: ${album.title}.`,
    alternates: { canonical: `/galerija/${album.slug}` },
    openGraph: { images: album.cover ? [{ url: album.cover.src }] : undefined },
  };
}

export default function AlbumPage({ params }: PageProps<"/galerija/[slug]">) {
  return (
    <div className="container-page py-12 md:py-16">
      <Link href="/galerija" className="inline-flex items-center gap-2 font-semibold text-cherry-deep hover:underline">
        <ArrowLeft aria-hidden className="size-4" /> Svi albumi
      </Link>
      <Suspense fallback={<div className="mt-4 h-14 w-2/3 max-w-md animate-pulse rounded-2xl bg-blossom" />}>
        <Album params={params} />
      </Suspense>
    </div>
  );
}

async function Album({ params }: { params: PageProps<"/galerija/[slug]">["params"] }) {
  const { slug } = await params;
  const album = await getAlbum(slug);
  if (!album) notFound();
  return (
    <>
      <h1 className="mt-4 text-4xl sm:text-5xl">{album.title}</h1>
      {(album.description || album.eventDate) && (
        <p className="mt-3 max-w-2xl text-lg text-pit-muted">
          {album.eventDate && <span className="font-semibold">{formatDate(album.eventDate)}. </span>}
          {album.description}
        </p>
      )}
      <div className="mt-10">
        {album.photos.length > 0 ? (
          <LightboxGallery photos={album.photos} albumTitle={album.title} />
        ) : (
          <p className="text-pit-muted">U ovom albumu još nema fotografija.</p>
        )}
      </div>
    </>
  );
}
