import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, count, desc, eq } from "drizzle-orm";
import { getDb, schema } from "../db";
import { CONTENT_TAG } from "./cache";
import { loadMedia, loadMediaMap } from "./media-repo";
import {
  defaultSettings,
  settingsSchemas,
  type AllSettings,
  type SettingsKey,
} from "@/lib/settings-schema";
import type { MediaImage } from "@/lib/media";

function tagContent() {
  cacheTag(CONTENT_TAG);
  // Edits refresh the cache immediately; the daily revalidation is only a safety net.
  cacheLife("days");
}

export async function readSettings(): Promise<AllSettings> {
  const rows = await getDb().select().from(schema.settings);
  const result = structuredClone(defaultSettings) as AllSettings;
  for (const row of rows) {
    const key = row.key as SettingsKey;
    const parser = settingsSchemas[key];
    if (!parser) continue;
    try {
      const parsed = parser.safeParse({ ...defaultSettings[key], ...JSON.parse(row.value) });
      if (parsed.success) (result as Record<SettingsKey, unknown>)[key] = parsed.data;
    } catch {
      // Ignore malformed rows and keep defaults.
    }
  }
  return result;
}

export async function getSettings(): Promise<AllSettings> {
  "use cache";
  tagContent();
  return readSettings();
}

export type PageContent = {
  slug: string;
  title: string;
  lead: string;
  bodyHtml: string;
  seoTitle: string;
  seoDescription: string;
  image: MediaImage | null;
};

export async function getPage(slug: string): Promise<PageContent | null> {
  "use cache";
  tagContent();
  const [page] = await getDb().select().from(schema.pages).where(eq(schema.pages.slug, slug)).limit(1);
  if (!page) return null;
  return {
    slug: page.slug,
    title: page.title,
    lead: page.lead,
    bodyHtml: page.bodyHtml,
    seoTitle: page.seoTitle,
    seoDescription: page.seoDescription,
    image: await loadMedia(page.imageId),
  };
}

export async function getHomeHero(): Promise<MediaImage | null> {
  "use cache";
  tagContent();
  const settings = await readSettings();
  return loadMedia(settings.home.heroImageId);
}

export type AgeGroupContent = {
  id: number;
  slug: string;
  name: string;
  ageLabel: string;
  summary: string;
  bodyHtml: string;
  capacity: number | null;
  freeSpots: number;
  image: MediaImage | null;
};

export async function getAgeGroups(): Promise<AgeGroupContent[]> {
  "use cache";
  tagContent();
  const rows = await getDb().select().from(schema.ageGroups).orderBy(asc(schema.ageGroups.sort), asc(schema.ageGroups.id));
  const images = await loadMediaMap(rows.map((r) => r.imageId));
  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    ageLabel: r.ageLabel,
    summary: r.summary,
    bodyHtml: r.bodyHtml,
    capacity: r.capacity,
    freeSpots: r.freeSpots,
    image: r.imageId ? (images.get(r.imageId) ?? null) : null,
  }));
}

export type TeamMemberContent = { id: number; name: string; role: string; bio: string; photo: MediaImage | null };

export async function getTeam(): Promise<TeamMemberContent[]> {
  "use cache";
  tagContent();
  const rows = await getDb()
    .select()
    .from(schema.teamMembers)
    .where(eq(schema.teamMembers.visible, true))
    .orderBy(asc(schema.teamMembers.sort), asc(schema.teamMembers.id));
  const photos = await loadMediaMap(rows.map((r) => r.photoId));
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    role: r.role,
    bio: r.bio,
    photo: r.photoId ? (photos.get(r.photoId) ?? null) : null,
  }));
}

export type PricePlanContent = {
  id: number;
  name: string;
  audience: string;
  price: number;
  period: string;
  features: string[];
  highlighted: boolean;
};

export async function getPrices(): Promise<PricePlanContent[]> {
  "use cache";
  tagContent();
  const rows = await getDb().select().from(schema.pricePlans).orderBy(asc(schema.pricePlans.sort), asc(schema.pricePlans.id));
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    audience: r.audience,
    price: r.price,
    period: r.period,
    features: safeStringArray(r.features),
    highlighted: r.highlighted,
  }));
}

export async function getSchedule() {
  "use cache";
  tagContent();
  return getDb().select().from(schema.scheduleItems).orderBy(asc(schema.scheduleItems.sort), asc(schema.scheduleItems.id));
}

export type PostSummary = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: Date | null;
  cover: MediaImage | null;
};

export async function getPosts(limit = 50): Promise<PostSummary[]> {
  "use cache";
  tagContent();
  const rows = await getDb()
    .select({
      id: schema.posts.id,
      slug: schema.posts.slug,
      title: schema.posts.title,
      excerpt: schema.posts.excerpt,
      publishedAt: schema.posts.publishedAt,
      coverId: schema.posts.coverId,
    })
    .from(schema.posts)
    .where(eq(schema.posts.published, true))
    .orderBy(desc(schema.posts.publishedAt), desc(schema.posts.id))
    .limit(limit);
  const covers = await loadMediaMap(rows.map((r) => r.coverId));
  return rows.map(({ coverId, ...r }) => ({ ...r, cover: coverId ? (covers.get(coverId) ?? null) : null }));
}

export type PostContent = PostSummary & { bodyHtml: string; updatedAt: Date };

export async function getPost(slug: string): Promise<PostContent | null> {
  "use cache";
  tagContent();
  const [row] = await getDb()
    .select()
    .from(schema.posts)
    .where(and(eq(schema.posts.slug, slug), eq(schema.posts.published, true)))
    .limit(1);
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    publishedAt: row.publishedAt,
    bodyHtml: row.bodyHtml,
    updatedAt: row.updatedAt,
    cover: await loadMedia(row.coverId),
  };
}

export type AlbumSummary = {
  id: number;
  slug: string;
  title: string;
  description: string;
  eventDate: string | null;
  photoCount: number;
  cover: MediaImage | null;
  updatedAt: Date;
};

export async function getAlbums(): Promise<AlbumSummary[]> {
  "use cache";
  tagContent();
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.albums)
    .where(eq(schema.albums.published, true))
    .orderBy(asc(schema.albums.sort), desc(schema.albums.eventDate), desc(schema.albums.id));
  const counts = await db
    .select({ albumId: schema.albumPhotos.albumId, n: count() })
    .from(schema.albumPhotos)
    .groupBy(schema.albumPhotos.albumId);
  const countMap = new Map(counts.map((c) => [c.albumId, c.n]));
  // Fall back to the first photo when no cover is chosen.
  const firstPhotos = await db
    .select({ albumId: schema.albumPhotos.albumId, mediaId: schema.albumPhotos.mediaId, sort: schema.albumPhotos.sort })
    .from(schema.albumPhotos)
    .orderBy(asc(schema.albumPhotos.sort), asc(schema.albumPhotos.id));
  const firstMap = new Map<number, number>();
  for (const p of firstPhotos) if (!firstMap.has(p.albumId)) firstMap.set(p.albumId, p.mediaId);
  const coverIds = rows.map((r) => r.coverId ?? firstMap.get(r.id) ?? null);
  const covers = await loadMediaMap(coverIds);
  return rows.map((r, i) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    description: r.description,
    eventDate: r.eventDate,
    photoCount: countMap.get(r.id) ?? 0,
    cover: coverIds[i] ? (covers.get(coverIds[i]!) ?? null) : null,
    updatedAt: r.updatedAt,
  }));
}

export type AlbumContent = Omit<AlbumSummary, "photoCount"> & {
  photos: { id: number; caption: string; image: MediaImage }[];
};

export async function getAlbum(slug: string): Promise<AlbumContent | null> {
  "use cache";
  tagContent();
  const db = getDb();
  const [album] = await db
    .select()
    .from(schema.albums)
    .where(and(eq(schema.albums.slug, slug), eq(schema.albums.published, true)))
    .limit(1);
  if (!album) return null;
  const photoRows = await db
    .select()
    .from(schema.albumPhotos)
    .where(eq(schema.albumPhotos.albumId, album.id))
    .orderBy(asc(schema.albumPhotos.sort), asc(schema.albumPhotos.id));
  const images = await loadMediaMap([...photoRows.map((p) => p.mediaId), album.coverId]);
  const photos = photoRows.flatMap((p) => {
    const image = images.get(p.mediaId);
    return image ? [{ id: p.id, caption: p.caption, image }] : [];
  });
  return {
    id: album.id,
    slug: album.slug,
    title: album.title,
    description: album.description,
    eventDate: album.eventDate,
    updatedAt: album.updatedAt,
    cover: (album.coverId ? images.get(album.coverId) : undefined) ?? photos[0]?.image ?? null,
    photos,
  };
}

/** A handful of recent photos across albums for the home page. */
/** Photos from published albums, each with the slug of its album (the home page links to it). */
export async function getRecentPhotos(limit = 8): Promise<{ image: MediaImage; albumSlug: string }[]> {
  "use cache";
  tagContent();
  const rows = await getDb()
    .select({ mediaId: schema.albumPhotos.mediaId, albumSlug: schema.albums.slug })
    .from(schema.albumPhotos)
    .innerJoin(schema.albums, eq(schema.albums.id, schema.albumPhotos.albumId))
    .where(eq(schema.albums.published, true))
    .orderBy(asc(schema.albums.sort), asc(schema.albumPhotos.sort))
    .limit(limit);
  const map = await loadMediaMap(rows.map((r) => r.mediaId));
  return rows.flatMap((r) => {
    const image = map.get(r.mediaId);
    return image ? [{ image, albumSlug: r.albumSlug }] : [];
  });
}

function safeStringArray(json: string): string[] {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}
