import path from "node:path";

/** Absolute folder holding the SQLite database and uploaded images. */
export function dataDir(): string {
  return path.resolve(process.cwd(), process.env.DATA_DIR || "./data");
}

export function uploadsDir(): string {
  return path.join(dataDir(), "uploads");
}

export function siteUrl(): string {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export const isProduction = process.env.NODE_ENV === "production";

/** Test copies of the site (NOINDEX=1) ask search engines to stay away. */
export function allowIndexing(): boolean {
  return process.env.NOINDEX !== "1";
}
