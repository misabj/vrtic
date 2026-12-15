import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ExternalLink, Trash2 } from "lucide-react";
import { PageTitle } from "@/components/admin/ui";
import { PostForm } from "@/components/admin/post-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { loadMedia } from "@/server/content/media-repo";
import { deletePost, savePost } from "../../../actions/posts";

function toDateInput(d: Date | null): string {
  if (!d) return "";
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function EditPostPage({ params, searchParams }: PageProps<"/admin/vesti/[id]">) {
  await requireUser();
  const { id } = await params;
  const postId = Number(id);
  if (!Number.isInteger(postId)) notFound();
  const [post] = await getDb().select().from(schema.posts).where(eq(schema.posts.id, postId));
  if (!post) notFound();
  const justCreated = (await searchParams).sacuvano === "1";

  return (
    <>
      <PageTitle
        title="Izmena vesti"
        back={{ href: "/admin/vesti", label: "Sve vesti" }}
        action={
          <div className="flex flex-wrap gap-2">
            {post.published && (
              <a
                href={`/vesti/${post.slug}`}
                target="_blank"
                className="inline-flex items-center gap-2 rounded-full border-2 border-line bg-white px-4 py-2 font-semibold hover:border-leaf"
              >
                <ExternalLink aria-hidden className="size-4" /> Pogledaj na sajtu
              </a>
            )}
            <ConfirmButton
              action={deletePost.bind(null, post.id)}
              confirmText={`Obrisati vest „${post.title}“? Ovo se ne može vratiti.`}
              className="rounded-full border-2 border-cherry-soft bg-white px-4 py-2 font-semibold text-cherry-deep hover:bg-blossom"
            >
              <Trash2 aria-hidden className="size-4" /> Obriši
            </ConfirmButton>
          </div>
        }
      />
      {justCreated && (
        <p role="status" className="mb-5 rounded-xl bg-leaf-soft px-4 py-3 font-medium text-leaf-deep">
          Vest je napravljena.
        </p>
      )}
      <PostForm
        action={savePost.bind(null, post.id)}
        isNew={false}
        values={{
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          bodyHtml: post.bodyHtml,
          published: post.published,
          publishedAt: toDateInput(post.publishedAt),
          cover: await loadMedia(post.coverId),
        }}
      />
    </>
  );
}
