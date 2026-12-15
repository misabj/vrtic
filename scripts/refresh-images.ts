/**
 * Updates photos in an existing database without touching anything else (users, texts, messages).
 *
 *   DATA_DIR=<folder> npm run refresh-images
 *
 * - A photo in /seed-images that is larger than the stored copy with the same original name replaces it
 *   (new WebP variants, same media id, so pages and albums keep pointing at it).
 * - A photo that is not stored yet is added, together with the albums from seed-images.ts.
 * - The home hero moves to the summer villa photo if it still shows the old low-resolution picture.
 * Writes deploy/image-changes.json with the files to upload and to delete on the server.
 */
import fs from "node:fs";
import path from "node:path";
import { eq, max } from "drizzle-orm";
import { getDb, getSqlite, schema } from "../src/server/db";
import { deleteImageFiles, processImage } from "../src/server/media/process";
import { uploadsDir } from "../src/server/env";
import { imageAlts, galleryAlbums } from "./seed-images";

const IMAGES_DIR = path.join(process.cwd(), "seed-images");
const OLD_HERO = "deca-na-snegu.jpg";
const NEW_HERO = "vila-dvoriste.jpg";

async function main() {
  const db = getDb();
  const now = new Date();
  const added: string[] = [];
  const removed: string[] = [];
  const variantFiles = (key: string, widths: number[]) => widths.map((w) => `${key}-${w}.webp`);

  const files = fs.readdirSync(IMAGES_DIR).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
  const ids = new Map<string, number>();

  for (const file of files) {
    const input = fs.readFileSync(path.join(IMAGES_DIR, file));
    const [existing] = await db.select().from(schema.media).where(eq(schema.media.originalName, file)).limit(1);
    if (existing) {
      ids.set(file, existing.id);
      const sharp = (await import("sharp")).default;
      const meta = await sharp(input).rotate().metadata();
      const width = meta.autoOrient?.width ?? meta.width ?? 0;
      if (width <= existing.width) continue;
      const img = await processImage(input, file, { enhance: true });
      await db
        .update(schema.media)
        .set({
          fileKey: img.fileKey,
          width: img.width,
          height: img.height,
          variants: JSON.stringify(img.variants),
          placeholder: img.placeholder,
          bytes: img.bytes,
        })
        .where(eq(schema.media.id, existing.id));
      const oldWidths = JSON.parse(existing.variants) as number[];
      await deleteImageFiles(existing.fileKey, oldWidths);
      removed.push(...variantFiles(existing.fileKey, oldWidths));
      added.push(...variantFiles(img.fileKey, img.variants));
      console.log(`  zamenjena ${file}: ${existing.width} → ${img.width} px`);
    } else {
      const img = await processImage(input, file, { enhance: true });
      const [row] = await db
        .insert(schema.media)
        .values({
          fileKey: img.fileKey,
          originalName: file,
          width: img.width,
          height: img.height,
          variants: JSON.stringify(img.variants),
          placeholder: img.placeholder,
          alt: imageAlts[file] ?? "Vrtić Mala višnja",
          bytes: img.bytes,
          createdAt: now,
        })
        .returning({ id: schema.media.id });
      ids.set(file, row.id);
      added.push(...variantFiles(img.fileKey, img.variants));
      console.log(`  dodata ${file}: ${img.width} px`);
    }
  }

  // Albums: create missing ones and append photos they do not have yet (nothing is removed).
  for (const album of galleryAlbums) {
    const photoIds = album.files.map((f) => ids.get(f)).filter((id): id is number => id !== undefined);
    let [row] = await db.select().from(schema.albums).where(eq(schema.albums.slug, album.slug)).limit(1);
    if (!row) {
      const [{ m }] = await db.select({ m: max(schema.albums.sort) }).from(schema.albums);
      [row] = await db
        .insert(schema.albums)
        .values({
          slug: album.slug,
          title: album.title,
          description: album.description,
          coverId: (album.cover && ids.get(album.cover)) || photoIds[0] || null,
          published: true,
          eventDate: album.eventDate,
          sort: (m ?? 0) + 1,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      console.log(`  novi album ${album.title}`);
    }
    const existing = new Set(
      (await db.select({ id: schema.albumPhotos.mediaId }).from(schema.albumPhotos).where(eq(schema.albumPhotos.albumId, row.id))).map((r) => r.id),
    );
    const [{ m }] = await db.select({ m: max(schema.albumPhotos.sort) }).from(schema.albumPhotos).where(eq(schema.albumPhotos.albumId, row.id));
    let sort = (m ?? -1) + 1;
    for (const id of photoIds) {
      if (existing.has(id)) continue;
      await db.insert(schema.albumPhotos).values({ albumId: row.id, mediaId: id, caption: "", sort: sort++ });
    }
  }

  // Home hero: only replaced when it still shows the old picture.
  const sqlite = getSqlite();
  const homeRow = sqlite.prepare("SELECT value FROM settings WHERE key = 'home'").get() as { value: string } | undefined;
  if (homeRow && ids.has(OLD_HERO) && ids.has(NEW_HERO)) {
    const home = JSON.parse(homeRow.value);
    if (home.heroImageId === ids.get(OLD_HERO)) {
      home.heroImageId = ids.get(NEW_HERO);
      sqlite.prepare("UPDATE settings SET value = ?, updated_at = ? WHERE key = 'home'").run(JSON.stringify(home), Date.now());
      console.log("  glavna fotografija: vila sa dvorištem");
    }
  }

  sqlite.exec("PRAGMA wal_checkpoint(TRUNCATE)");
  fs.mkdirSync("deploy", { recursive: true });
  fs.writeFileSync("deploy/image-changes.json", JSON.stringify({ uploads: uploadsDir(), added, removed }, null, 2));
  console.log(`Gotovo: ${added.length} novih fajlova, ${removed.length} za brisanje (deploy/image-changes.json).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
