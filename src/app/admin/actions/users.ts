"use server";

import { revalidatePath } from "next/cache";
import { and, count, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/server/db";
import { requireAdmin, requireUser } from "@/server/auth/session";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { invalid, saved, str } from "@/server/admin/form";
import type { ActionState } from "./types";

const password = z.string().min(10, "Lozinka mora imati najmanje 10 znakova.").max(200, "Lozinka je predugačka.");

const createSchema = z.object({
  name: z.string().trim().min(2, "Upišite ime.").max(80, "Ime je predugačko."),
  email: z.string().trim().toLowerCase().email("Upišite ispravnu e-mail adresu.").max(120),
  role: z.enum(["admin", "editor"], { error: "Izaberite ulogu." }),
  password,
});

export async function createUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = createSchema.safeParse({
    name: str(formData, "name"),
    email: str(formData, "email"),
    role: str(formData, "role"),
    password: str(formData, "password"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const db = getDb();
  const [exists] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, parsed.data.email));
  if (exists) return { ok: false, error: "Korisnik sa ovom e-mail adresom već postoji.", fieldErrors: { email: "Adresa je zauzeta." }, savedAt: Date.now() };
  const now = new Date();
  await db.insert(schema.users).values({
    name: parsed.data.name,
    email: parsed.data.email,
    role: parsed.data.role,
    passwordHash: await hashPassword(parsed.data.password),
    createdAt: now,
    updatedAt: now,
  });
  revalidatePath("/admin/korisnici");
  return saved(`Nalog za ${parsed.data.email} je napravljen. Pošaljite lozinku osobi lično, ne e-mailom.`);
}

export async function resetUserPassword(id: number, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = password.safeParse(str(formData, "password"));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message, savedAt: Date.now() };
  const db = getDb();
  await db.update(schema.users).set({ passwordHash: await hashPassword(parsed.data), updatedAt: new Date() }).where(eq(schema.users.id, id));
  // Sign the user out everywhere so the old password stops working immediately.
  await db.delete(schema.sessions).where(eq(schema.sessions.userId, id));
  return saved("Lozinka je promenjena.");
}

async function otherAdminsCount(id: number): Promise<number> {
  const [r] = await getDb()
    .select({ n: count() })
    .from(schema.users)
    .where(and(eq(schema.users.role, "admin"), ne(schema.users.id, id)));
  return r?.n ?? 0;
}

export async function setUserRole(id: number, role: "admin" | "editor"): Promise<{ ok: boolean; error?: string }> {
  const me = await requireAdmin();
  if (role !== "admin" && role !== "editor") return { ok: false, error: "Nepoznata uloga." };
  if (id === me.id) return { ok: false, error: "Ne možete promeniti sopstvenu ulogu." };
  if (role === "editor" && (await otherAdminsCount(id)) === 0) return { ok: false, error: "Mora postojati bar jedan administrator." };
  await getDb().update(schema.users).set({ role, updatedAt: new Date() }).where(eq(schema.users.id, id));
  revalidatePath("/admin/korisnici");
  return { ok: true };
}

export async function deleteUser(id: number): Promise<{ ok: boolean; error?: string }> {
  const me = await requireAdmin();
  if (id === me.id) return { ok: false, error: "Ne možete obrisati sopstveni nalog." };
  const [user] = await getDb().select({ role: schema.users.role }).from(schema.users).where(eq(schema.users.id, id));
  if (!user) return { ok: false, error: "Korisnik ne postoji." };
  if (user.role === "admin" && (await otherAdminsCount(id)) === 0) return { ok: false, error: "Mora postojati bar jedan administrator." };
  await getDb().delete(schema.users).where(eq(schema.users.id, id));
  revalidatePath("/admin/korisnici");
  return { ok: true };
}

const profileSchema = z.object({ name: z.string().trim().min(2, "Upišite ime.").max(80, "Ime je predugačko.") });

export async function updateOwnProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await requireUser();
  const parsed = profileSchema.safeParse({ name: str(formData, "name") });
  if (!parsed.success) return invalid(parsed.error);
  await getDb().update(schema.users).set({ name: parsed.data.name, updatedAt: new Date() }).where(eq(schema.users.id, me.id));
  revalidatePath("/admin", "layout");
  return saved("Ime je sačuvano.");
}

const emailSchema = z.object({
  email: z.string().trim().toLowerCase().email("Upišite ispravnu e-mail adresu.").max(120),
  current: z.string().min(1, "Upišite trenutnu lozinku."),
});

/** Changes the e-mail used to sign in; the current password confirms it is really the account owner. */
export async function changeOwnEmail(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await requireUser();
  const parsed = emailSchema.safeParse({ email: str(formData, "email"), current: formData.get("current") });
  if (!parsed.success) return invalid(parsed.error);
  const db = getDb();
  const [user] = await db.select({ passwordHash: schema.users.passwordHash }).from(schema.users).where(eq(schema.users.id, me.id));
  if (!user || !(await verifyPassword(parsed.data.current, user.passwordHash))) {
    return { ok: false, error: "Trenutna lozinka nije tačna.", fieldErrors: { current: "Lozinka nije tačna." }, savedAt: Date.now() };
  }
  const [taken] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(and(eq(schema.users.email, parsed.data.email), ne(schema.users.id, me.id)));
  if (taken) return { ok: false, error: "Ova e-mail adresa je već zauzeta.", fieldErrors: { email: "Adresa je zauzeta." }, savedAt: Date.now() };
  await db.update(schema.users).set({ email: parsed.data.email, updatedAt: new Date() }).where(eq(schema.users.id, me.id));
  revalidatePath("/admin", "layout");
  return saved(`E-mail za prijavu je sada ${parsed.data.email}.`);
}
