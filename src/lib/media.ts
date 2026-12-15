/** Serializable image description passed from the server to components. */
export type MediaImage = {
  id: number;
  src: string;
  srcSet: string;
  width: number;
  height: number;
  placeholder: string;
  alt: string;
};

export type MediaRow = {
  id: number;
  fileKey: string;
  width: number;
  height: number;
  variants: string;
  placeholder: string;
  alt: string;
};

export function mediaUrl(fileKey: string, width: number): string {
  return `/media/${fileKey}-${width}.webp`;
}

export function toMediaImage(row: MediaRow | null | undefined): MediaImage | null {
  if (!row) return null;
  let variants: number[] = [];
  try {
    variants = JSON.parse(row.variants) as number[];
  } catch {
    variants = [];
  }
  if (variants.length === 0) return null;
  const largest = variants[variants.length - 1];
  return {
    id: row.id,
    src: mediaUrl(row.fileKey, largest),
    srcSet: variants.map((w) => `${mediaUrl(row.fileKey, w)} ${w}w`).join(", "),
    width: row.width,
    height: row.height,
    placeholder: row.placeholder,
    alt: row.alt,
  };
}
