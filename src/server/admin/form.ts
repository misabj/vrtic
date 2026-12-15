import "server-only";
import { updateTag } from "next/cache";
import type { ZodError } from "zod";
import { CONTENT_TAG } from "../content/cache";
import type { ActionState } from "@/app/admin/actions/types";

export function str(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

export function bool(formData: FormData, key: string): boolean {
  const v = formData.get(key);
  return v === "on" || v === "true" || v === "1";
}

export function optionalId(formData: FormData, key: string): number | null {
  const n = Number(str(formData, key));
  return Number.isInteger(n) && n > 0 ? n : null;
}

export function lines(formData: FormData, key: string): string[] {
  return str(formData, key)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

export function invalid(error: ZodError): ActionState {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return { ok: false, error: "Proverite označena polja.", fieldErrors, savedAt: Date.now() };
}

export function saved(message = "Sačuvano."): ActionState {
  return { ok: true, message, savedAt: Date.now() };
}

/** Refreshes the cached public site after any content change. */
export function refreshSite() {
  updateTag(CONTENT_TAG);
}
