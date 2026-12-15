import type { MetadataRoute } from "next";
import { siteUrl } from "@/server/env";
import { getAlbums, getPosts } from "@/server/content/queries";

const staticPaths = [
  "",
  "/o-nama",
  "/vrtic-i-jasle",
  "/tim",
  "/program",
  "/dnevni-ritam",
  "/ishrana",
  "/upis",
  "/cene",
  "/subvencija",
  "/polazak-u-vrtic",
  "/galerija",
  "/vesti",
  "/kontakt",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [posts, albums] = await Promise.all([getPosts(500), getAlbums()]);
  return [
    ...staticPaths.map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...posts.map((p) => ({ url: `${base}/vesti/${p.slug}`, lastModified: p.publishedAt ?? undefined, priority: 0.5 })),
    ...albums.map((a) => ({ url: `${base}/galerija/${a.slug}`, lastModified: a.updatedAt, priority: 0.4 })),
  ];
}
