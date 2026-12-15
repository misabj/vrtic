import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { uploadsDir } from "../env";

export const VARIANT_WIDTHS = [480, 960, 1600, 2200] as const;
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const ACCEPTED_FORMATS = new Set(["jpeg", "png", "webp", "gif", "avif", "heif", "tiff"]);

export type ProcessedImage = {
  fileKey: string;
  width: number;
  height: number;
  variants: number[];
  placeholder: string;
  bytes: number;
};

export function slugifyFileName(name: string): string {
  const base = name.replace(/\.[^.]+$/, "");
  return (
    base
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/đ/gi, "dj")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "slika"
  );
}

export function variantFileName(fileKey: string, width: number): string {
  return `${fileKey}-${width}.webp`;
}

/**
 * Converts an uploaded image into responsive WebP variants.
 * `enhance` applies a gentle clean-up (contrast, saturation, sharpening) for old, soft photos.
 */
export async function processImage(
  input: Buffer,
  originalName: string,
  options: { enhance?: boolean } = {},
): Promise<ProcessedImage> {
  const meta = await sharp(input, { failOn: "error" }).metadata();
  if (!meta.format || !ACCEPTED_FORMATS.has(meta.format)) {
    throw new Error("Format slike nije podržan. Koristite JPG, PNG, WebP ili HEIC.");
  }

  const base = sharp(input, { failOn: "error" }).rotate(); // apply EXIF orientation, strip metadata
  const oriented = await base.clone().toBuffer({ resolveWithObject: true });
  const width = oriented.info.width;
  const height = oriented.info.height;

  let pipeline = sharp(oriented.data);
  if (options.enhance) {
    pipeline = pipeline.normalise({ lower: 1, upper: 99 }).modulate({ saturation: 1.08 }).sharpen({ sigma: 0.7 });
  }
  const prepared = await pipeline.toBuffer();

  const fileKey = `${slugifyFileName(originalName)}-${crypto.randomBytes(5).toString("hex")}`;
  const dir = uploadsDir();
  await fs.mkdir(dir, { recursive: true });

  const widths: number[] = VARIANT_WIDTHS.filter((w) => w < width);
  // Always keep one variant at (capped) original size.
  widths.push(Math.min(width, VARIANT_WIDTHS[VARIANT_WIDTHS.length - 1]));
  const unique = [...new Set(widths)].sort((a, b) => a - b);

  let bytes = 0;
  for (const w of unique) {
    const out = await sharp(prepared)
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: w <= 480 ? 72 : 78, effort: 5, smartSubsample: true })
      .toBuffer();
    bytes += out.length;
    await fs.writeFile(path.join(dir, variantFileName(fileKey, w)), out);
  }

  const tiny = await sharp(prepared).resize({ width: 24 }).webp({ quality: 40 }).toBuffer();
  const placeholder = `data:image/webp;base64,${tiny.toString("base64")}`;

  return { fileKey, width, height, variants: unique, placeholder, bytes };
}

export async function deleteImageFiles(fileKey: string, variants: number[]) {
  const dir = uploadsDir();
  await Promise.all(
    variants.map((w) => fs.rm(path.join(dir, variantFileName(fileKey, w)), { force: true })),
  );
}
