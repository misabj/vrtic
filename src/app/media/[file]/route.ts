import fs from "node:fs/promises";
import path from "node:path";
import { uploadsDir } from "@/server/env";

const SAFE_NAME = /^[a-z0-9-]{1,80}-\d{2,5}\.webp$/;

/** Serves uploaded images from the data folder. File names are unique, so they are cached forever. */
export async function GET(_req: Request, ctx: RouteContext<"/media/[file]">) {
  const { file } = await ctx.params;
  if (!SAFE_NAME.test(file)) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(path.join(uploadsDir(), file));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "image/webp",
        "Content-Length": String(data.length),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
