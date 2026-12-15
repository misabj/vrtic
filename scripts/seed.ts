/**
 * Fills an empty database with the content of the previous site and creates the first admin.
 * Run: npm run seed            (only seeds what is missing)
 *      npm run seed -- --reset (deletes all content except users, then seeds again)
 */
import fs from "node:fs";
import path from "node:path";
import { getDb, getSqlite, schema } from "../src/server/db";
import { hashPassword } from "../src/server/auth/password";
import { processImage } from "../src/server/media/process";
import { sanitizeRichText } from "../src/server/sanitize";
import { uploadsDir } from "../src/server/env";
import { defaultSettings } from "../src/lib/settings-schema";
import {
  seedGroups,
  seedHighlights,
  seedMeals,
  seedPages,
  seedPosts,
  seedPrices,
  seedSchedule,
  seedTeam,
} from "./seed-data";
import { imageAlts, galleryAlbums } from "./seed-images";

const IMAGES_DIR = path.join(process.cwd(), "seed-images");
const reset = process.argv.includes("--reset");

function loadEnvFile(file: string) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

async function main() {
  loadEnvFile(path.join(process.cwd(), ".env.local"));
  loadEnvFile(path.join(process.cwd(), ".env"));
  const db = getDb();
  const sqlite = getSqlite();
  const now = new Date();

  if (reset) {
    console.log("Brišem postojeći sadržaj (korisnici ostaju)...");
    sqlite.exec(`
      DELETE FROM album_photos; DELETE FROM albums; DELETE FROM posts; DELETE FROM schedule_items;
      DELETE FROM price_plans; DELETE FROM team_members; DELETE FROM age_groups; DELETE FROM pages;
      DELETE FROM settings; DELETE FROM media;
    `);
    fs.rmSync(uploadsDir(), { recursive: true, force: true });
  }

  // First administrator.
  const userCount = sqlite.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number };
  if (userCount.n === 0) {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password || password.length < 10) {
      throw new Error("Postavite ADMIN_EMAIL i ADMIN_PASSWORD (najmanje 10 znakova) u .env.local");
    }
    await db.insert(schema.users).values({
      email: email.toLowerCase(),
      name: "Administrator",
      passwordHash: await hashPassword(password),
      role: "admin",
      createdAt: now,
      updatedAt: now,
    });
    console.log(`Kreiran administrator: ${email}`);
  }

  const pageCount = sqlite.prepare("SELECT COUNT(*) AS n FROM pages").get() as { n: number };
  if (pageCount.n > 0) {
    console.log("Sadržaj već postoji, preskačem (koristite --reset za ponovno punjenje).");
    return;
  }

  // Images: convert every seed image to WebP variants.
  const mediaIds = new Map<string, number>();
  const files = fs.existsSync(IMAGES_DIR)
    ? fs.readdirSync(IMAGES_DIR).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()
    : [];
  for (const file of files) {
    const input = fs.readFileSync(path.join(IMAGES_DIR, file));
    const isLogo = file.includes("logo");
    const img = await processImage(input, file, { enhance: !isLogo });
    const [row] = await db
      .insert(schema.media)
      .values({
        fileKey: img.fileKey,
        originalName: file,
        width: img.width,
        height: img.height,
        variants: JSON.stringify(img.variants),
        placeholder: img.placeholder,
        alt: imageAlts[file] ?? "Deca u vrtiću Mala višnja",
        bytes: img.bytes,
        createdAt: now,
      })
      .returning({ id: schema.media.id });
    mediaIds.set(file, row.id);
    console.log(`  slika ${file} → ${img.variants.join(", ")} px (${Math.round(img.bytes / 1024)} KB)`);
  }
  const mediaId = (file?: string) => (file ? (mediaIds.get(file) ?? null) : null);

  // Settings.
  const settingsValues = {
    ...defaultSettings,
    home: {
      ...defaultSettings.home,
      heroImageId: mediaId("vila-dvoriste.jpg") ?? mediaId(files[0]),
      highlights: seedHighlights,
    },
    meals: { items: seedMeals },
  };
  for (const [key, value] of Object.entries(settingsValues)) {
    await db.insert(schema.settings).values({ key, value: JSON.stringify(value), updatedAt: now });
  }

  for (const page of seedPages) {
    await db.insert(schema.pages).values({
      slug: page.slug,
      title: page.title,
      lead: page.lead,
      bodyHtml: sanitizeRichText(page.bodyHtml),
      seoTitle: "",
      seoDescription: page.seoDescription,
      imageId: mediaId(page.image),
      updatedAt: now,
    });
  }

  const groupImages = [
    "odmor.jpg",
    "igraonica-potkrovlje.jpg",
    "soba-sunce.jpg",
    "soba-mapa.jpg",
    "deca-crtaju.jpg",
    "soba-stolovi.jpg",
  ];
  for (const [i, g] of seedGroups.entries()) {
    await db.insert(schema.ageGroups).values({
      ...g,
      bodyHtml: sanitizeRichText(g.bodyHtml),
      imageId: mediaId(groupImages[i]),
      sort: i,
      createdAt: now,
      updatedAt: now,
    });
  }

  for (const [i, t] of seedTeam.entries()) {
    await db.insert(schema.teamMembers).values({ ...t, sort: i, createdAt: now, updatedAt: now });
  }

  for (const [i, pr] of seedPrices.entries()) {
    await db.insert(schema.pricePlans).values({
      name: pr.name,
      audience: pr.audience,
      price: pr.price,
      period: "mesečno",
      features: JSON.stringify(pr.features),
      highlighted: pr.highlighted,
      sort: i,
      createdAt: now,
      updatedAt: now,
    });
  }

  for (const [i, s] of seedSchedule.entries()) {
    await db.insert(schema.scheduleItems).values({ time: s.time, title: s.title, note: s.note ?? "", sort: i });
  }

  for (const post of seedPosts) {
    const date = new Date(`${post.publishedAt}T09:00:00`);
    await db.insert(schema.posts).values({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      bodyHtml: sanitizeRichText(post.bodyHtml),
      coverId: mediaId(post.cover),
      published: true,
      publishedAt: date,
      createdAt: date,
      updatedAt: date,
    });
  }

  for (const [i, album] of galleryAlbums.entries()) {
    const photos = album.files.filter((f) => mediaIds.has(f));
    if (photos.length === 0) continue;
    const [row] = await db
      .insert(schema.albums)
      .values({
        slug: album.slug,
        title: album.title,
        description: album.description,
        coverId: mediaId(album.cover) ?? mediaId(photos[0]),
        published: true,
        eventDate: album.eventDate,
        sort: i,
        createdAt: now,
        updatedAt: now,
      })
      .returning({ id: schema.albums.id });
    for (const [j, f] of photos.entries()) {
      await db.insert(schema.albumPhotos).values({ albumId: row.id, mediaId: mediaIds.get(f)!, caption: "", sort: j });
    }
  }

  console.log("Gotovo: sadržaj je upisan u bazu.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
