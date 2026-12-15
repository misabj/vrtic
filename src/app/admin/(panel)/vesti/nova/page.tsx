import { PageTitle } from "@/components/admin/ui";
import { PostForm } from "@/components/admin/post-form";
import { requireUser } from "@/server/auth/session";
import { savePost } from "../../../actions/posts";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function NewPostPage() {
  await requireUser();
  return (
    <>
      <PageTitle title="Nova vest" back={{ href: "/admin/vesti", label: "Sve vesti" }} />
      <PostForm
        action={savePost.bind(null, null)}
        isNew
        values={{ title: "", slug: "", excerpt: "", bodyHtml: "", published: true, publishedAt: "", cover: null }}
      />
    </>
  );
}
