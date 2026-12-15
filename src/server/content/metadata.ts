import "server-only";
import type { Metadata } from "next";
import { getPage } from "./queries";

export async function pageMetadata(slug: string, path: string): Promise<Metadata> {
  const page = await getPage(slug);
  if (!page) return {};
  const title = page.seoTitle || page.title;
  const description = page.seoDescription || page.lead;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      images: page.image ? [{ url: page.image.src, width: page.image.width, height: page.image.height }] : undefined,
    },
  };
}
