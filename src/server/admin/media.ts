import "server-only";
import { eq, max } from "drizzle-orm";
import { getDb, schema } from "../db";
import { processImage } from "../media/process";
import { toMediaImage, type MediaImage } from "@/lib/media";

/** Stores an uploaded image as WebP variants and registers it in the media library. */
export async function storeUpload(
  input: Buffer,
  originalName: string,
  options: { albumId?: number | null; alt?: string } = {},
): Promise<MediaImage> {
  const img = await processImage(input, originalName);
  const db = getDb();
  const alt = (options.alt ?? "").trim().slice(0, 200);
  const [row] = await db
    .insert(schema.media)
    .values({
      fileKey: img.fileKey,
      originalName: originalName.slice(0, 200),
      width: img.width,
      height: img.height,
      variants: JSON.stringify(img.variants),
      placeholder: img.placeholder,
      alt,
      bytes: img.bytes,
      createdAt: new Date(),
    })
    .returning();

  if (options.albumId) {
    const [album] = await db.select({ id: schema.albums.id }).from(schema.albums).where(eq(schema.albums.id, options.albumId));
    if (album) {
      const [{ m }] = await db
        .select({ m: max(schema.albumPhotos.sort) })
        .from(schema.albumPhotos)
        .where(eq(schema.albumPhotos.albumId, album.id));
      await db.insert(schema.albumPhotos).values({ albumId: album.id, mediaId: row.id, caption: "", sort: (m ?? -1) + 1 });
      await db.update(schema.albums).set({ updatedAt: new Date() }).where(eq(schema.albums.id, album.id));
    }
  }
  return toMediaImage(row)!;
}
