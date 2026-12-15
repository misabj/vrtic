"use server";

import { redirect } from "next/navigation";
import { count, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/server/db";
import { fakeVerify, hashPassword, verifyPassword } from "@/server/auth/password";
import { clientIp, createSession, destroySession, requireUser } from "@/server/auth/session";
import { rateLimit, resetRateLimit } from "@/server/rate-limit";
import type { ActionState } from "./types";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(120),
  password: z.string().min(1).max(200),
});

/**
 * First deploy: when the database has no users yet, the first administrator is created from the
 * ADMIN_EMAIL / ADMIN_PASSWORD environment variables. Remove ADMIN_PASSWORD from the host afterwards.
 */
async function bootstrapAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email || password.length < 10) return;
  const db = getDb();
  const [{ n }] = await db.select({ n: count() }).from(schema.users);
  if (n > 0) return;
  const now = new Date();
  await db
    .insert(schema.users)
    .values({ email, name: "Administrator", role: "admin", passwordHash: await hashPassword(password), createdAt: now, updatedAt: now })
    .onConflictDoNothing();
}

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { ok: false, error: "Upišite email i lozinku." };

  const ip = await clientIp();
  const key = `login:${ip}:${parsed.data.email}`;
  const limit = rateLimit(key, 6, 15 * 60 * 1000);
  if (!limit.ok) {
    const minutes = Math.ceil(limit.retryAfterMs / 60000);
    return { ok: false, error: `Previše neuspešnih pokušaja. Pokušajte ponovo za ${minutes} min.` };
  }

  await bootstrapAdmin();
  const db = getDb();
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, parsed.data.email)).limit(1);
  if (!user) {
    await fakeVerify();
    return { ok: false, error: "Pogrešan email ili lozinka." };
  }
  if (!(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return { ok: false, error: "Pogrešan email ili lozinka." };
  }

  resetRateLimit(key);
  await db.update(schema.users).set({ lastLoginAt: new Date() }).where(eq(schema.users.id, user.id));
  await createSession(user.id);
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/prijava");
}

const passwordSchema = z
  .object({
    current: z.string().min(1, "Upišite trenutnu lozinku."),
    next: z.string().min(10, "Nova lozinka mora imati najmanje 10 znakova.").max(200),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "Lozinke se ne poklapaju." });

export async function changeOwnPassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const me = await requireUser();
  const parsed = passwordSchema.safeParse({
    current: formData.get("current"),
    next: formData.get("next"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Proverite polja.", savedAt: Date.now() };
  const db = getDb();
  const [user] = await db.select().from(schema.users).where(eq(schema.users.id, me.id)).limit(1);
  if (!user || !(await verifyPassword(parsed.data.current, user.passwordHash))) {
    return { ok: false, error: "Trenutna lozinka nije tačna.", savedAt: Date.now() };
  }
  await db
    .update(schema.users)
    .set({ passwordHash: await hashPassword(parsed.data.next), updatedAt: new Date() })
    .where(eq(schema.users.id, me.id));
  return { ok: true, message: "Lozinka je promenjena.", savedAt: Date.now() };
}
