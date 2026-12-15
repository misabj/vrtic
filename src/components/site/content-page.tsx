import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import Link from "next/link";
import { PageHeader, RichText } from "./blocks";
import { getPage } from "@/server/content/queries";

/** Standard page: header from the `pages` table, its rich text, plus optional extra content. */
export async function ContentPage({
  slug,
  children,
  aside,
  bodyFirst = true,
}: {
  slug: string;
  children?: ReactNode;
  aside?: ReactNode;
  bodyFirst?: boolean;
}) {
  const page = await getPage(slug);
  if (!page) notFound();
  const body = page.bodyHtml ? <RichText html={page.bodyHtml} /> : null;
  return (
    <>
      <PageHeader title={page.title} lead={page.lead} image={page.image} />
      <div className="container-page py-14 md:py-20">
        <div className={aside ? "grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16" : ""}>
          <div>
            {bodyFirst && body}
            {children && <div className={body && bodyFirst ? "mt-14" : ""}>{children}</div>}
            {!bodyFirst && body && <div className={children ? "mt-14" : ""}>{body}</div>}
          </div>
          {aside && <aside className="lg:sticky lg:top-28 lg:self-start">{aside}</aside>}
        </div>
      </div>
    </>
  );
}

export function VisitAside({ title = "Zakažite posetu", text }: { title?: string; text?: string }) {
  return (
    <div className="rounded-[2rem] bg-blossom p-6">
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-2 text-pit-muted">
        {text ?? "Dođite da upoznate vaspitače i prostor. Javićemo vam se da dogovorimo termin."}
      </p>
      <Link href="/kontakt#poseta" className="btn btn-primary mt-5 w-full">
        Zakažite posetu
      </Link>
    </div>
  );
}
