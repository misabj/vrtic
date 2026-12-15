"use server";

import { revalidatePath } from "next/cache";
import { count, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/server/db";
import { requireUser } from "@/server/auth/session";
import { deleteImageFiles } from "@/server/media/process";
import { refreshSite } from "@/server/admin/form";
import { readSettings } from "@/server/content/queries";
import { toMediaImage, type MediaImage } from "@/lib/media";

const PAGE_SIZE = 36;

export async function listMedia(page: number): Promise<{ items: MediaImage[]; total: number; pageSize: number }> {
  await requireUser();
  const p = Number.isInteger(page) && page > 0 ? page : 1;
  const db = getDb();
  const [[total], rows] = await Promise.all([
    db.select({ n: count() }).from(schema.media),
    db
      .select()
      .from(schema.media)
      .orderBy(desc(schema.media.createdAt), desc(schema.media.id))
      .limit(PAGE_SIZE)
      .offset((p - 1) * PAGE_SIZE),
  ]);
  return { items: rows.flatMap((r) => toMediaImage(r) ?? []), total: total.n, pageSize: PAGE_SIZE };
}

export async function updateMediaAlt(id: number, alt: string): Promise<{ ok: boolean }> {
  await requireUser();
  const parsed = z.object({ id: z.number().int().positive(), alt: z.string().trim().max(200) }).safeParse({ id, alt });
  if (!parsed.success) return { ok: false };
  await getDb().update(schema.media).set({ alt: parsed.data.alt }).where(eq(schema.media.id, parsed.data.id));
  refreshSite();
  return { ok: true };
}

/** Where an image is used, so it is not deleted by accident. */
async function mediaUsage(id: number): Promise<string[]> {
  const db = getDb();
  const uses: string[] = [];
  const check = async (label: string, query: Promise<{ n: number }[]>) => {
    const [r] = await query;
    if (r && r.n > 0) uses.push(label);
  };
  await Promise.all([
    check("stranica", db.select({ n: count() }).from(schema.pages).where(eq(schema.pages.imageId, id))),
    check("grupa", db.select({ n: count() }).from(schema.ageGroups).where(eq(schema.ageGroups.imageId, id))),
    check("tim", db.select({ n: count() }).from(schema.teamMembers).where(eq(schema.teamMembers.photoId, id))),
    check("vest", db.select({ n: count() }).from(schema.posts).where(eq(schema.posts.coverId, id))),
    check("naslovna albuma", db.select({ n: count() }).from(schema.albums).where(eq(schema.albums.coverId, id))),
    check("album", db.select({ n: count() }).from(schema.albumPhotos).where(eq(schema.albumPhotos.mediaId, id))),
  ]);
  const settings = await readSettings();
  if (settings.home.heroImageId === id) uses.push("početna strana");
  return uses;
}

export async function deleteMedia(id: number): Promise<{ ok: boolean; error?: string }> {
  await requireUser();
  if (!Number.isInteger(id) || id <= 0) return { ok: false, error: "Neispravna slika." };
  const uses = await mediaUsage(id);
  if (uses.length > 0) {
    return { ok: false, error: `Slika se koristi (${uses.join(", ")}). Prvo je zamenite ili uklonite tamo.` };
  }
  const db = getDb();
  const [row] = await db.select().from(schema.media).where(eq(schema.media.id, id));
  if (!row) return { ok: false, error: "Slika ne postoji." };
  await db.delete(schema.media).where(eq(schema.media.id, id));
  await deleteImageFiles(row.fileKey, JSON.parse(row.variants) as number[]);
  revalidatePath("/admin/mediji");
  return { ok: true };
}
