"use server";

import { redirect } from "next/navigation";
import { and, eq, inArray, ne } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema, transaction } from "@/server/db";
import { requireUser } from "@/server/auth/session";
import { bool, invalid, refreshSite, saved, str } from "@/server/admin/form";
import { slugify } from "@/lib/format";
import type { ActionState } from "./types";

const albumSchema = z.object({
  title: z.string().trim().min(2, "Naziv albuma je obavezan.").max(120),
  slug: z.string().trim().max(80).regex(/^[a-z0-9-]*$/, "Samo mala slova bez kvačica, brojevi i crtice."),
  description: z.string().trim().max(500, "Opis je predugačak."),
  eventDate: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "Neispravan datum."),
  published: z.boolean(),
});

async function uniqueSlug(base: string, exceptId?: number) {
  const db = getDb();
  let slug = base || "album";
  for (let i = 2; i < 100; i++) {
    const where = exceptId ? and(eq(schema.albums.slug, slug), ne(schema.albums.id, exceptId)) : eq(schema.albums.slug, slug);
    const [exists] = await db.select({ id: schema.albums.id }).from(schema.albums).where(where).limit(1);
    if (!exists) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}

export async function saveAlbum(id: number | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const parsed = albumSchema.safeParse({
    title: str(formData, "title"),
    slug: str(formData, "slug"),
    description: str(formData, "description"),
    eventDate: str(formData, "eventDate"),
    published: bool(formData, "published"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const d = parsed.data;
  const slug = await uniqueSlug(slugify(d.slug || d.title), id ?? undefined);
  const now = new Date();
  const db = getDb();
  const values = { title: d.title, slug, description: d.description, eventDate: d.eventDate || null, published: d.published, updatedAt: now };
  if (id) {
    await db.update(schema.albums).set(values).where(eq(schema.albums.id, id));
    refreshSite();
    return saved();
  }
  const [row] = await db
    .insert(schema.albums)
    .values({ ...values, sort: 0, createdAt: now })
    .returning({ id: schema.albums.id });
  refreshSite();
  redirect(`/admin/galerija/${row.id}`);
}

export async function deleteAlbum(id: number) {
  await requireUser();
  if (!Number.isInteger(id) || id <= 0) return;
  // Photos stay in the image library; only the album and its photo list are removed.
  await getDb().delete(schema.albums).where(eq(schema.albums.id, id));
  refreshSite();
  redirect("/admin/galerija");
}

export async function reorderAlbumPhotos(albumId: number, photoIds: number[]) {
  await requireUser();
  const ids = z.array(z.number().int().positive()).max(2000).parse(photoIds);
  transaction((sqlite) => {
    const stmt = sqlite.prepare("UPDATE album_photos SET sort = ? WHERE id = ? AND album_id = ?");
    ids.forEach((photoId, index) => stmt.run(index, photoId, albumId));
  });
  refreshSite();
}

export async function updatePhotoCaption(photoId: number, caption: string) {
  await requireUser();
  const c = z.string().trim().max(200).parse(caption);
  await getDb().update(schema.albumPhotos).set({ caption: c }).where(eq(schema.albumPhotos.id, photoId));
  refreshSite();
}

export async function removeAlbumPhotos(albumId: number, photoIds: number[]) {
  await requireUser();
  const ids = z.array(z.number().int().positive()).max(2000).parse(photoIds);
  if (ids.length === 0) return;
  const db = getDb();
  const rows = await db
    .select({ mediaId: schema.albumPhotos.mediaId })
    .from(schema.albumPhotos)
    .where(and(eq(schema.albumPhotos.albumId, albumId), inArray(schema.albumPhotos.id, ids)));
  await db.delete(schema.albumPhotos).where(and(eq(schema.albumPhotos.albumId, albumId), inArray(schema.albumPhotos.id, ids)));
  const [album] = await db.select({ coverId: schema.albums.coverId }).from(schema.albums).where(eq(schema.albums.id, albumId));
  if (album?.coverId && rows.some((r) => r.mediaId === album.coverId)) {
    await db.update(schema.albums).set({ coverId: null }).where(eq(schema.albums.id, albumId));
  }
  refreshSite();
}

export async function setAlbumCover(albumId: number, mediaId: number) {
  await requireUser();
  await getDb().update(schema.albums).set({ coverId: mediaId, updatedAt: new Date() }).where(eq(schema.albums.id, albumId));
  refreshSite();
}

export async function moveAlbum(albumId: number, direction: -1 | 1) {
  await requireUser();
  const db = getDb();
  const albums = await db.select({ id: schema.albums.id }).from(schema.albums).orderBy(schema.albums.sort, schema.albums.id);
  const index = albums.findIndex((a) => a.id === albumId);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= albums.length) return;
  [albums[index], albums[target]] = [albums[target], albums[index]];
  transaction((sqlite) => {
    const stmt = sqlite.prepare("UPDATE albums SET sort = ? WHERE id = ?");
    albums.forEach((a, i) => stmt.run(i, a.id));
  });
  refreshSite();
}

/** Called after uploads finish, so the public gallery shows the new photos. */
export async function albumPhotosChanged() {
  await requireUser();
  refreshSite();
}
