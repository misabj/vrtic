"use server";

import { z } from "zod";
import { getDb, schema } from "@/server/db";
import { clientIp } from "@/server/auth/session";
import { rateLimit } from "@/server/rate-limit";
import { sendNotification } from "@/server/notify";

export type MessageFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<FieldName, string>>;
  /** Submitted values, returned on error so the form keeps what was typed. */
  values?: Partial<Record<FieldName, string>>;
  attempt?: number;
};

type FieldName = "name" | "email" | "phone" | "body" | "childAge" | "preferredDate";

const messageSchema = z
  .object({
    kind: z.enum(["kontakt", "poseta"]),
    name: z.string().trim().min(2, "Upišite ime i prezime.").max(100, "Ime je predugačko."),
    email: z.union([z.literal(""), z.email("Proverite email adresu.").max(120)]),
    phone: z
      .string()
      .trim()
      .max(40, "Broj telefona je predugačak.")
      .refine((v) => v === "" || /^[+\d][\d\s/()-]{5,}$/.test(v), "Proverite broj telefona."),
    childAge: z.string().trim().max(60),
    preferredDate: z.string().trim().max(60),
    body: z.string().trim().max(3000, "Poruka je predugačka (najviše 3000 znakova)."),
  })
  .superRefine((v, ctx) => {
    if (!v.email && !v.phone) {
      ctx.addIssue({ code: "custom", path: ["phone"], message: "Ostavite telefon ili email da bismo vam odgovorili." });
    }
    if (v.kind === "kontakt" && v.body.length < 5) {
      ctx.addIssue({ code: "custom", path: ["body"], message: "Napišite poruku." });
    }
  });

export async function submitMessage(prev: MessageFormState, formData: FormData): Promise<MessageFormState> {
  const str = (k: string) => String(formData.get(k) ?? "").slice(0, 4000);
  const values = {
    name: str("name"),
    email: str("email"),
    phone: str("phone"),
    childAge: str("childAge"),
    preferredDate: str("preferredDate"),
    body: str("body"),
  };
  const attempt = (prev.attempt ?? 0) + 1;
  const fail = (message: string, fieldErrors?: MessageFormState["fieldErrors"]): MessageFormState => ({
    status: "error",
    message,
    fieldErrors,
    values,
    attempt,
  });

  // Spam protection: hidden field must stay empty and the form must not be submitted instantly.
  if (str("website") !== "") return { status: "success", message: "Hvala na poruci!" };
  const startedAt = Number(formData.get("startedAt") ?? 0);
  if (!startedAt || Date.now() - startedAt < 2500) {
    return fail("Poruka nije poslata. Pokušajte ponovo za nekoliko sekundi.");
  }

  const ip = await clientIp();
  if (!rateLimit(`msg:${ip}`, 5, 60 * 60 * 1000).ok) {
    return fail("Poslali ste više poruka zaredom. Pozovite nas telefonom ili pokušajte kasnije.");
  }

  const parsed = messageSchema.safeParse({ kind: formData.get("kind"), ...values });
  if (!parsed.success) {
    const fieldErrors: MessageFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as FieldName;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return fail("Proverite označena polja.", fieldErrors);
  }

  const data = parsed.data;
  await getDb().insert(schema.messages).values({ ...data, read: false, createdAt: new Date() });

  const title = data.kind === "poseta" ? "Zahtev za posetu vrtiću" : "Nova poruka sa sajta";
  const lines = [
    `${title}`,
    "",
    `Ime: ${data.name}`,
    data.phone && `Telefon: ${data.phone}`,
    data.email && `Email: ${data.email}`,
    data.childAge && `Uzrast deteta: ${data.childAge}`,
    data.preferredDate && `Željeni termin: ${data.preferredDate}`,
    data.body && `\n${data.body}`,
  ].filter(Boolean);
  await sendNotification(`${title}: ${data.name}`, lines.join("\n"), data.email || undefined);

  return {
    status: "success",
    message:
      data.kind === "poseta"
        ? "Hvala! Javićemo vam se uskoro da dogovorimo termin posete."
        : "Hvala na poruci! Odgovorićemo vam uskoro.",
  };
}
