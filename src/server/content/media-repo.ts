import "server-only";
import { inArray } from "drizzle-orm";
import { getDb, schema } from "../db";
import { toMediaImage, type MediaImage } from "@/lib/media";

export async function loadMediaMap(ids: (number | null | undefined)[]): Promise<Map<number, MediaImage>> {
  const unique = [...new Set(ids.filter((id): id is number => typeof id === "number"))];
  const map = new Map<number, MediaImage>();
  if (unique.length === 0) return map;
  const rows = await getDb().select().from(schema.media).where(inArray(schema.media.id, unique));
  for (const row of rows) {
    const img = toMediaImage(row);
    if (img) map.set(row.id, img);
  }
  return map;
}

export async function loadMedia(id: number | null | undefined): Promise<MediaImage | null> {
  if (!id) return null;
  return (await loadMediaMap([id])).get(id) ?? null;
}
