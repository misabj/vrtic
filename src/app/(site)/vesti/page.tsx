import { notFound } from "next/navigation";
import { PageHeader, PostCard } from "@/components/site/blocks";
import { pageMetadata } from "@/server/content/metadata";
import { getPage, getPosts } from "@/server/content/queries";

export function generateMetadata() {
  return pageMetadata("vesti", "/vesti");
}

export default async function NewsPage() {
  const [page, posts] = await Promise.all([getPage("vesti"), getPosts(100)]);
  if (!page) notFound();
  return (
    <>
      <PageHeader title={page.title} lead={page.lead} />
      <div className="container-page py-14 md:py-20">
        {posts.length === 0 ? (
          <p className="text-lg text-pit-muted">Još nema objavljenih vesti.</p>
        ) : (
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} headingLevel="h2" />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
