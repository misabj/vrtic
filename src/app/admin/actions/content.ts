"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema, transaction } from "@/server/db";
import { requireUser } from "@/server/auth/session";
import { sanitizeRichText } from "@/server/sanitize";
import { bool, invalid, lines, optionalId, refreshSite, saved, str } from "@/server/admin/form";
import { slugify } from "@/lib/format";
import type { ActionState } from "./types";

/* ---------- Pages ---------- */

const pageSchema = z.object({
  title: z.string().trim().min(2, "Naslov je obavezan.").max(120),
  lead: z.string().trim().max(400, "Uvod je predugačak (najviše 400 znakova)."),
  bodyHtml: z.string().max(200_000, "Tekst je predugačak."),
  seoTitle: z.string().trim().max(70, "Najviše 70 znakova."),
  seoDescription: z.string().trim().max(170, "Najviše 170 znakova."),
  imageId: z.number().int().positive().nullable(),
});

export async function savePage(slug: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const parsed = pageSchema.safeParse({
    title: str(formData, "title"),
    lead: str(formData, "lead"),
    bodyHtml: str(formData, "bodyHtml"),
    seoTitle: str(formData, "seoTitle"),
    seoDescription: str(formData, "seoDescription"),
    imageId: optionalId(formData, "imageId"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const result = await getDb()
    .update(schema.pages)
    .set({ ...parsed.data, bodyHtml: sanitizeRichText(parsed.data.bodyHtml), updatedAt: new Date() })
    .where(eq(schema.pages.slug, slug))
    .returning({ slug: schema.pages.slug });
  if (result.length === 0) return { ok: false, error: "Stranica ne postoji." };
  refreshSite();
  return saved("Stranica je sačuvana.");
}

/* ---------- Age groups ---------- */

const groupSchema = z.object({
  name: z.string().trim().min(2, "Naziv je obavezan.").max(80),
  ageLabel: z.string().trim().min(1, "Uzrast je obavezan.").max(40),
  summary: z.string().trim().max(300),
  bodyHtml: z.string().max(50_000),
  capacity: z.number().int().min(1).max(100).nullable(),
  freeSpots: z.number({ error: "Upišite broj." }).int().min(0, "Ne može biti manje od 0.").max(100),
  imageId: z.number().int().positive().nullable(),
});

function intOrNull(v: string): number | null {
  if (v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

export async function saveGroup(id: number | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const parsed = groupSchema.safeParse({
    name: str(formData, "name"),
    ageLabel: str(formData, "ageLabel"),
    summary: str(formData, "summary"),
    bodyHtml: str(formData, "bodyHtml"),
    capacity: intOrNull(str(formData, "capacity")),
    freeSpots: Number(str(formData, "freeSpots") || "0"),
    imageId: optionalId(formData, "imageId"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const data = { ...parsed.data, bodyHtml: sanitizeRichText(parsed.data.bodyHtml), updatedAt: new Date() };
  const db = getDb();
  if (id) {
    await db.update(schema.ageGroups).set(data).where(eq(schema.ageGroups.id, id));
    refreshSite();
    return saved("Grupa je sačuvana.");
  }
  let slug = slugify(data.name) || "grupa";
  const [exists] = await db.select({ id: schema.ageGroups.id }).from(schema.ageGroups).where(eq(schema.ageGroups.slug, slug));
  if (exists) slug = `${slug}-${Date.now().toString(36)}`;
  await db.insert(schema.ageGroups).values({ ...data, slug, sort: 99, createdAt: new Date() });
  refreshSite();
  redirect("/admin/grupe");
}

/** Quick editor on the groups list: free spots for all groups at once, plus the enrollment switch. */
export async function saveFreeSpots(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const updates: { id: number; spots: number }[] = [];
  for (const [key, value] of formData.entries()) {
    const m = key.match(/^spots-(\d+)$/);
    if (!m) continue;
    const spots = Number(value);
    if (!Number.isInteger(spots) || spots < 0 || spots > 100) {
      return { ok: false, error: "Broj slobodnih mesta mora biti ceo broj od 0 do 100.", savedAt: Date.now() };
    }
    updates.push({ id: Number(m[1]), spots });
  }
  const open = bool(formData, "enrollmentOpen");
  transaction((sqlite) => {
    const stmt = sqlite.prepare("UPDATE age_groups SET free_spots = ?, updated_at = ? WHERE id = ?");
    for (const u of updates) stmt.run(u.spots, Date.now(), u.id);
    const row = sqlite.prepare("SELECT value FROM settings WHERE key = 'site'").get() as { value: string } | undefined;
    const site = row ? JSON.parse(row.value) : {};
    site.enrollmentOpen = open;
    sqlite
      .prepare("INSERT INTO settings (key, value, updated_at) VALUES ('site', ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at")
      .run(JSON.stringify(site), Date.now());
  });
  refreshSite();
  return saved("Slobodna mesta su sačuvana.");
}

export async function deleteGroup(id: number) {
  await requireUser();
  await getDb().delete(schema.ageGroups).where(eq(schema.ageGroups.id, id));
  refreshSite();
  redirect("/admin/grupe");
}

/* ---------- Team ---------- */

const teamSchema = z.object({
  name: z.string().trim().min(2, "Ime je obavezno.").max(80),
  role: z.string().trim().min(2, "Uloga je obavezna.").max(120),
  bio: z.string().trim().max(400),
  photoId: z.number().int().positive().nullable(),
  visible: z.boolean(),
});

export async function saveTeamMember(id: number | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const parsed = teamSchema.safeParse({
    name: str(formData, "name"),
    role: str(formData, "role"),
    bio: str(formData, "bio"),
    photoId: optionalId(formData, "photoId"),
    visible: bool(formData, "visible"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const db = getDb();
  const now = new Date();
  if (id) {
    await db.update(schema.teamMembers).set({ ...parsed.data, updatedAt: now }).where(eq(schema.teamMembers.id, id));
    refreshSite();
    return saved();
  }
  await db.insert(schema.teamMembers).values({ ...parsed.data, sort: 999, createdAt: now, updatedAt: now });
  refreshSite();
  redirect("/admin/tim");
}

export async function deleteTeamMember(id: number) {
  await requireUser();
  await getDb().delete(schema.teamMembers).where(eq(schema.teamMembers.id, id));
  refreshSite();
  redirect("/admin/tim");
}

/* ---------- Prices ---------- */

const priceSchema = z.object({
  name: z.string().trim().min(2, "Naziv je obavezan.").max(60),
  audience: z.string().trim().max(80),
  price: z.number({ error: "Upišite cenu." }).int("Cena mora biti ceo broj.").min(0).max(10_000_000),
  period: z.string().trim().min(1).max(30),
  features: z.array(z.string().max(200)).max(20, "Najviše 20 stavki."),
  highlighted: z.boolean(),
});

export async function savePrice(id: number | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const parsed = priceSchema.safeParse({
    name: str(formData, "name"),
    audience: str(formData, "audience"),
    price: Number(str(formData, "price").replace(/[.\s]/g, "")),
    period: str(formData, "period") || "mesečno",
    features: lines(formData, "features"),
    highlighted: bool(formData, "highlighted"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const db = getDb();
  const now = new Date();
  const values = { ...parsed.data, features: JSON.stringify(parsed.data.features) };
  if (id) {
    await db.update(schema.pricePlans).set({ ...values, updatedAt: now }).where(eq(schema.pricePlans.id, id));
    refreshSite();
    return saved();
  }
  await db.insert(schema.pricePlans).values({ ...values, sort: 999, createdAt: now, updatedAt: now });
  refreshSite();
  redirect("/admin/cene");
}

export async function deletePrice(id: number) {
  await requireUser();
  await getDb().delete(schema.pricePlans).where(eq(schema.pricePlans.id, id));
  refreshSite();
  redirect("/admin/cene");
}

/* ---------- Ordering (groups, team, prices) ---------- */

const sortableTables = { groups: "age_groups", team: "team_members", prices: "price_plans" } as const;

export async function moveItem(kind: keyof typeof sortableTables, id: number, direction: -1 | 1) {
  await requireUser();
  const table = sortableTables[kind];
  if (!table) return;
  transaction((sqlite) => {
    const rows = sqlite.prepare(`SELECT id FROM ${table} ORDER BY sort, id`).all() as { id: number }[];
    const index = rows.findIndex((r) => r.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= rows.length) return;
    [rows[index], rows[target]] = [rows[target], rows[index]];
    const stmt = sqlite.prepare(`UPDATE ${table} SET sort = ? WHERE id = ?`);
    rows.forEach((r, i) => stmt.run(i, r.id));
  });
  refreshSite();
}

/* ---------- Daily schedule ---------- */

const scheduleSchema = z
  .array(
    z.object({
      time: z.string().trim().min(1, "Upišite vreme.").max(20),
      title: z.string().trim().min(1, "Upišite aktivnost.").max(80),
      note: z.string().trim().max(160),
    }),
  )
  .max(30, "Najviše 30 stavki.");

export async function saveSchedule(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const times = formData.getAll("time").map(String);
  const titles = formData.getAll("title").map(String);
  const notes = formData.getAll("note").map(String);
  const rows = times
    .map((time, i) => ({ time, title: titles[i] ?? "", note: notes[i] ?? "" }))
    .filter((r) => r.time.trim() || r.title.trim());
  const parsed = scheduleSchema.safeParse(rows);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Proverite stavke.", savedAt: Date.now() };
  transaction((sqlite) => {
    sqlite.exec("DELETE FROM schedule_items");
    const stmt = sqlite.prepare("INSERT INTO schedule_items (time, title, note, sort) VALUES (?, ?, ?, ?)");
    parsed.data.forEach((r, i) => stmt.run(r.time, r.title, r.note, i));
  });
  refreshSite();
  return saved("Dnevni raspored je sačuvan.");
}

/* ---------- Cache ---------- */

/** Rebuilds every public page from the database; a safety net after a deploy or a manual database change. */
export async function refreshPublicSite(): Promise<ActionState> {
  await requireUser();
  refreshSite();
  return saved("Sajt je osvežen.");
}
