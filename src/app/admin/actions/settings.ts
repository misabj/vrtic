"use server";

import { getDb, schema } from "@/server/db";
import { requireUser } from "@/server/auth/session";
import { bool, invalid, lines, optionalId, refreshSite, saved, str } from "@/server/admin/form";
import { settingsSchemas, type SettingsKey } from "@/lib/settings-schema";
import type { ActionState } from "./types";

function pairs(formData: FormData, a: string, b: string) {
  const first = formData.getAll(a).map(String);
  const second = formData.getAll(b).map(String);
  return first
    .map((v, i) => ({ [a]: v.trim(), [b]: (second[i] ?? "").trim() }))
    .filter((row) => row[a] || row[b]);
}

/** Accepts "facebook.com/x" as well as full links. */
function url(fd: FormData, key: string): string {
  const v = str(fd, key).trim();
  return v && !/^https?:\/\//i.test(v) ? `https://${v}` : v;
}

function readForm(key: SettingsKey, fd: FormData): unknown {
  switch (key) {
    case "site":
      return {
        name: str(fd, "name"),
        tagline: str(fd, "tagline"),
        announcement: str(fd, "announcement"),
        announcementActive: bool(fd, "announcementActive"),
        enrollmentOpen: bool(fd, "enrollmentOpen"),
      };
    case "contact":
      return {
        address: str(fd, "address"),
        addressNote: str(fd, "addressNote"),
        city: str(fd, "city"),
        phones: lines(fd, "phones"),
        email: str(fd, "email").trim(),
        hours: str(fd, "hours"),
        hoursNote: str(fd, "hoursNote"),
        callWindow: str(fd, "callWindow"),
        facebook: url(fd, "facebook"),
        instagram: url(fd, "instagram"),
        mapQuery: str(fd, "mapQuery"),
        pib: str(fd, "pib"),
        registryNumber: str(fd, "registryNumber"),
      };
    case "home":
      return {
        heroTitle: str(fd, "heroTitle"),
        heroText: str(fd, "heroText"),
        heroImageId: optionalId(fd, "heroImageId"),
        highlights: pairs(fd, "title", "text"),
      };
    case "meals":
      return { items: pairs(fd, "label", "time") };
  }
}

/** Serbian messages per top-level field; Zod's defaults are English. */
const fieldMessages: Record<string, string> = {
  name: "Naziv je obavezan (do 80 znakova).",
  address: "Adresa je obavezna.",
  email: "Upišite ispravnu e-mail adresu ili ostavite prazno.",
  facebook: "Upišite punu adresu, na primer https://www.facebook.com/malavisnja",
  instagram: "Upišite punu adresu, na primer https://www.instagram.com/malavisnja",
  phones: "Najviše 4 telefona, svaki u svom redu.",
  heroTitle: "Naslov je obavezan (do 120 znakova).",
  highlights: "Svaka stavka mora imati naslov do 60 znakova i tekst do 220 znakova (najviše 6 stavki).",
  items: "Svaki obrok mora imati naziv (najviše 8 obroka).",
};

export async function saveSettings(key: SettingsKey, _prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();
  const parser = settingsSchemas[key];
  if (!parser) return { ok: false, error: "Nepoznata podešavanja.", savedAt: Date.now() };
  const parsed = parser.safeParse(readForm(key, formData));
  if (!parsed.success) {
    const state = invalid(parsed.error);
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = fieldMessages[field] ?? "Proverite dužinu teksta.";
    }
    const nested = Object.keys(fieldErrors).find((f) => f === "highlights" || f === "items");
    return { ...state, fieldErrors, error: nested ? fieldErrors[nested] : state.error };
  }
  const now = new Date();
  await getDb()
    .insert(schema.settings)
    .values({ key, value: JSON.stringify(parsed.data), updatedAt: now })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: JSON.stringify(parsed.data), updatedAt: now } });
  refreshSite();
  return saved("Podešavanja su sačuvana.");
}
