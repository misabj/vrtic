import type { MediaImage } from "@/lib/media";

export const ACCEPT_IMAGES = "image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif";

/** Uploads one image with progress reporting. */
export function uploadImage(
  file: File,
  options: { albumId?: number; onProgress?: (fraction: number) => void } = {},
): Promise<MediaImage> {
  return new Promise((resolve, reject) => {
    const data = new FormData();
    data.append("file", file);
    if (options.albumId) data.append("albumId", String(options.albumId));
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) options.onProgress?.(e.loaded / e.total);
    };
    xhr.onload = () => {
      let body: { image?: MediaImage; error?: string } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        // ignore
      }
      if (xhr.status >= 200 && xhr.status < 300 && body.image) resolve(body.image);
      else reject(new Error(body.error ?? `Otpremanje nije uspelo (${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error("Nema veze sa serverom. Proverite internet i pokušajte ponovo."));
    xhr.send(data);
  });
}
