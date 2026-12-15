import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ExternalLink } from "lucide-react";
import { PageTitle } from "@/components/admin/ui";
import { ActionForm, Field, FormStatus, SubmitButton, TextArea } from "@/components/admin/form";
import { ImagePicker } from "@/components/admin/image-picker";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { loadMedia } from "@/server/content/media-repo";
import { savePage } from "../../../actions/content";
import { pagePaths } from "@/lib/page-paths";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function EditPagePage({ params }: PageProps<"/admin/stranice/[slug]">) {
  await requireUser();
  const { slug } = await params;
  const [page] = await getDb().select().from(schema.pages).where(eq(schema.pages.slug, slug));
  if (!page) notFound();
  const path = pagePaths[page.slug] ?? `/${page.slug}`;

  return (
    <>
      <PageTitle
        title={page.title}
        back={{ href: "/admin/stranice", label: "Sve stranice" }}
        action={
          <a
            href={path}
            target="_blank"
            className="inline-flex items-center gap-2 rounded-full border-2 border-line bg-white px-4 py-2 font-semibold hover:border-leaf"
          >
            <ExternalLink aria-hidden className="size-4" /> Pogledaj na sajtu
          </a>
        }
      />
      <ActionForm action={savePage.bind(null, page.slug)} className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-6">
          <Field label="Naslov" name="title" defaultValue={page.title} required maxLength={120} />
          <TextArea label="Uvod" name="lead" defaultValue={page.lead} maxLength={400} hint="Kratak tekst ispod naslova." />
          <RichTextEditor name="bodyHtml" label="Tekst stranice" initialHtml={page.bodyHtml} />
        </div>
        <div className="space-y-5">
          <div className="space-y-4 rounded-3xl border border-line bg-white p-5">
            <FormStatus />
            <SubmitButton>Sačuvaj izmene</SubmitButton>
          </div>
          <div className="rounded-3xl border border-line bg-white p-5">
            <ImagePicker name="imageId" label="Fotografija stranice" initial={await loadMedia(page.imageId)} />
          </div>
          <div className="space-y-4 rounded-3xl border border-line bg-white p-5">
            <p className="font-semibold">Pretraživači (Google)</p>
            <Field label="Naslov za Google" name="seoTitle" defaultValue={page.seoTitle} maxLength={70} hint="Ako je prazno, koristi se naslov stranice." />
            <TextArea label="Opis za Google" name="seoDescription" defaultValue={page.seoDescription} maxLength={170} hint="Do 170 znakova. Ako je prazno, koristi se uvod." />
          </div>
        </div>
      </ActionForm>
    </>
  );
}
