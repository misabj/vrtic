"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/server/db";
import { requireUser } from "@/server/auth/session";

function validId(id: unknown): id is number {
  return typeof id === "number" && Number.isInteger(id) && id > 0;
}

export async function setMessageRead(id: number, read: boolean) {
  await requireUser();
  if (!validId(id)) return;
  await getDb().update(schema.messages).set({ read: Boolean(read) }).where(eq(schema.messages.id, id));
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(id: number) {
  await requireUser();
  if (!validId(id)) return;
  await getDb().delete(schema.messages).where(eq(schema.messages.id, id));
  revalidatePath("/admin", "layout");
}
