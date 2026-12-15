import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { RichText } from "@/components/site/blocks";
import { Picture } from "@/components/site/picture";
import { formatDate } from "@/lib/format";
import { getPost, getPosts } from "@/server/content/queries";

export async function generateStaticParams() {
  const posts = await getPosts(200);
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/vesti/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/vesti/${post.slug}` },
    openGraph: {
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
      images: post.cover ? [{ url: post.cover.src }] : undefined,
    },
  };
}

export default function PostPage({ params }: PageProps<"/vesti/[slug]">) {
  return (
    <article className="container-page py-12 md:py-16">
      <div className="mx-auto max-w-3xl">
        <Link href="/vesti" className="inline-flex items-center gap-2 font-semibold text-cherry-deep hover:underline">
          <ArrowLeft aria-hidden className="size-4" /> Sve vesti
        </Link>
      </div>
      <Suspense fallback={<div className="mx-auto mt-6 h-14 max-w-3xl animate-pulse rounded-2xl bg-blossom" />}>
        <Post params={params} />
      </Suspense>
    </article>
  );
}

async function Post({ params }: { params: PageProps<"/vesti/[slug]">["params"] }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  return (
    <>
      <div className="mx-auto max-w-3xl">
        <p className="mt-6 text-pit-muted">
          <time dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt)}</time>
        </p>
        <h1 className="mt-2 text-4xl sm:text-5xl">{post.title}</h1>
        {post.excerpt && <p className="mt-4 text-xl text-pit-muted">{post.excerpt}</p>}
      </div>
      {post.cover && (
        <div className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-[2rem]">
          <Picture image={post.cover} sizes="(min-width: 1024px) 896px, 92vw" priority />
        </div>
      )}
      <div className="mx-auto mt-10 max-w-3xl">
        <RichText html={post.bodyHtml} />
      </div>
    </>
  );
}
