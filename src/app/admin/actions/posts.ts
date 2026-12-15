"use server";

import { redirect } from "next/navigation";
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/server/db";
import { requireUser } from "@/server/auth/session";
import { sanitizeRichText, htmlToText } from "@/server/sanitize";
import { bool, invalid, optionalId, refreshSite, saved, str } from "@/server/admin/form";
import { slugify } from "@/lib/format";
import type { ActionState } from "./types";

const postSchema = z.object({
  title: z.string().trim().min(3, "Naslov je obavezan.").max(140, "Naslov je predugačak."),
  slug: z
    .string()
    .trim()
    .max(80)
    .regex(/^[a-z0-9-]*$/, "Adresa sme da sadrži samo mala slova bez kvačica, brojeve i crtice."),
  excerpt: z.string().trim().max(300, "Kratak opis je predugačak (najviše 300 znakova)."),
  bodyHtml: z.string().max(100_000, "Tekst je predugačak."),
  published: z.boolean(),
  publishedAt: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "Neispravan datum."),
  coverId: z.number().int().positive().nullable(),
});

async function uniqueSlug(base: string, exceptId?: number): Promise<string> {
  const db = getDb();
  let slug = base || "vest";
  for (let i = 2; i < 100; i++) {
    const where = exceptId
      ? and(eq(schema.posts.slug, slug), ne(schema.posts.id, exceptId))
      : eq(schema.posts.slug, slug);
    const [exists] = await db.select({ id: schema.posts.id }).from(schema.posts).where(where).limit(1);
    if (!exists) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}

export async function savePost(id: number | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const parsed = postSchema.safeParse({
    title: str(formData, "title"),
    slug: str(formData, "slug"),
    excerpt: str(formData, "excerpt"),
    bodyHtml: str(formData, "bodyHtml"),
    published: bool(formData, "published"),
    publishedAt: str(formData, "publishedAt"),
    coverId: optionalId(formData, "coverId"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const data = parsed.data;
  const bodyHtml = sanitizeRichText(data.bodyHtml);
  const excerpt = data.excerpt || htmlToText(bodyHtml).slice(0, 200);
  const slug = await uniqueSlug(slugify(data.slug || data.title), id ?? undefined);
  const now = new Date();
  const publishedAt = data.publishedAt ? new Date(`${data.publishedAt}T09:00:00`) : data.published ? now : null;
  const db = getDb();

  if (id) {
    const [existing] = await db.select({ id: schema.posts.id }).from(schema.posts).where(eq(schema.posts.id, id));
    if (!existing) return { ok: false, error: "Vest ne postoji." };
    await db
      .update(schema.posts)
      .set({ title: data.title, slug, excerpt, bodyHtml, published: data.published, publishedAt, coverId: data.coverId, updatedAt: now })
      .where(eq(schema.posts.id, id));
    refreshSite();
    return saved(data.published ? "Vest je sačuvana i objavljena." : "Vest je sačuvana kao nacrt.");
  }

  const [row] = await db
    .insert(schema.posts)
    .values({
      title: data.title,
      slug,
      excerpt,
      bodyHtml,
      published: data.published,
      publishedAt,
      coverId: data.coverId,
      createdAt: now,
      updatedAt: now,
    })
    .returning({ id: schema.posts.id });
  refreshSite();
  redirect(`/admin/vesti/${row.id}?sacuvano=1`);
}

export async function deletePost(id: number) {
  await requireUser();
  if (!Number.isInteger(id) || id <= 0) return;
  await getDb().delete(schema.posts).where(eq(schema.posts.id, id));
  refreshSite();
  redirect("/admin/vesti");
}
