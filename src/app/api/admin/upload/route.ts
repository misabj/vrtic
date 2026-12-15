import { revalidateTag } from "next/cache";
import { getSessionUser } from "@/server/auth/session";
import { storeUpload } from "@/server/admin/media";
import { MAX_UPLOAD_BYTES } from "@/server/media/process";
import { CONTENT_TAG } from "@/server/content/cache";

/** Upload of one image (the admin client sends files one by one, with progress). */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "Niste prijavljeni." }, { status: 401 });

  // CSRF protection: only accept requests coming from this site.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) {
    return Response.json({ error: "Zahtev nije dozvoljen." }, { status: 403 });
  }

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_UPLOAD_BYTES + 1024 * 1024) {
    return Response.json({ error: "Slika je prevelika (najviše 25 MB)." }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Neispravan zahtev." }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "Izaberite sliku." }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return Response.json({ error: "Slika je prevelika (najviše 25 MB)." }, { status: 413 });
  }
  const albumId = Number(form.get("albumId") ?? 0);

  try {
    const image = await storeUpload(Buffer.from(await file.arrayBuffer()), file.name || "slika", {
      albumId: Number.isInteger(albumId) && albumId > 0 ? albumId : null,
      alt: String(form.get("alt") ?? ""),
    });
    if (albumId) revalidateTag(CONTENT_TAG, { expire: 0 });
    return Response.json({ image });
  } catch (err) {
    console.error("Upload failed", err);
    const message = err instanceof Error && err.message.startsWith("Format") ? err.message : "Slika nije mogla da se obradi. Probajte JPG ili PNG.";
    return Response.json({ error: message }, { status: 422 });
  }
}
