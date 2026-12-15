"use client";

import { useRef, useState, useTransition } from "react";
import { ImagePlus, Library, Loader2, Trash2, Upload, X } from "lucide-react";
import { listMedia } from "@/app/admin/actions/media";
import { ACCEPT_IMAGES, uploadImage } from "./upload";
import type { MediaImage } from "@/lib/media";

/** Chooses one image: upload a new one or pick from the library. Submits the media id. */
export function ImagePicker({
  name,
  label,
  initial,
  hint,
}: {
  name: string;
  label: string;
  initial: MediaImage | null;
  hint?: string;
}) {
  const [image, setImage] = useState<MediaImage | null>(initial);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLDialogElement>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setProgress(0);
    try {
      setImage(await uploadImage(file, { onProgress: setProgress }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Otpremanje nije uspelo.");
    } finally {
      setProgress(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="@container">
      <p className="mb-1 text-sm font-semibold">{label}</p>
      <input type="hidden" name={name} value={image?.id ?? ""} />
      <div className="flex flex-col gap-4 rounded-2xl border-2 border-dashed border-line bg-white p-3 @md:flex-row @md:items-center">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-blossom @md:w-44">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview of a pre-generated variant
            <img src={image.src} srcSet={image.srcSet} sizes="300px" alt={image.alt} className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center text-pit-muted">
              <ImagePlus aria-hidden className="size-8" />
            </span>
          )}
          {progress !== null && (
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/80 text-sm font-semibold">
              <Loader2 aria-hidden className="size-5 animate-spin" />
              {progress < 1 ? `${Math.round(progress * 100)}%` : "Obrađujem…"}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full bg-leaf px-4 py-2 text-sm font-semibold text-white hover:bg-leaf-deep"
          >
            <Upload aria-hidden className="size-4" /> Otpremi novu
          </button>
          <button
            type="button"
            onClick={() => libraryRef.current?.showModal()}
            className="inline-flex items-center gap-2 rounded-full border-2 border-line px-4 py-2 text-sm font-semibold hover:border-leaf"
          >
            <Library aria-hidden className="size-4" /> Izaberi postojeću
          </button>
          {image && (
            <button
              type="button"
              onClick={() => setImage(null)}
              className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-cherry-deep hover:bg-blossom"
            >
              <Trash2 aria-hidden className="size-4" /> Ukloni
            </button>
          )}
          <input ref={fileRef} type="file" accept={ACCEPT_IMAGES} className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        </div>
      </div>
      {error && <p className="mt-1 text-sm text-cherry-deep">{error}</p>}
      {hint && !error && <p className="mt-1 text-sm text-pit-muted">{hint}</p>}
      <MediaLibraryDialog
        dialogRef={libraryRef}
        onSelect={(img) => {
          setImage(img);
          libraryRef.current?.close();
        }}
      />
    </div>
  );
}

function MediaLibraryDialog({
  dialogRef,
  onSelect,
}: {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  onSelect: (img: MediaImage) => void;
}) {
  const [items, setItems] = useState<MediaImage[] | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [pending, startTransition] = useTransition();

  function load(p: number) {
    startTransition(async () => {
      const res = await listMedia(p);
      setItems((prev) => (p === 1 ? res.items : [...(prev ?? []), ...res.items]));
      setHasMore(p * res.pageSize < res.total);
      setPage(p);
    });
  }

  return (
    <dialog
      ref={dialogRef}
      onToggle={(e) => {
        if ((e.target as HTMLDialogElement).open && items === null) load(1);
      }}
      className="m-auto w-[min(56rem,94vw)] rounded-3xl p-0 backdrop:bg-pit/50"
      aria-label="Biblioteka slika"
    >
      <div className="flex items-center justify-between border-b border-line p-4">
        <h2 className="text-xl">Izaberite sliku</h2>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Zatvori"
          className="inline-flex size-10 items-center justify-center rounded-full hover:bg-blossom"
        >
          <X aria-hidden />
        </button>
      </div>
      <div className="max-h-[70vh] overflow-y-auto p-4">
        {items === null ? (
          <p className="flex items-center gap-2 text-pit-muted">
            <Loader2 aria-hidden className="size-4 animate-spin" /> Učitavanje…
          </p>
        ) : items.length === 0 ? (
          <p className="text-pit-muted">Biblioteka je prazna. Otpremite prvu sliku.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {items.map((img) => (
              <li key={img.id}>
                <button
                  type="button"
                  onClick={() => onSelect(img)}
                  className="block aspect-square w-full overflow-hidden rounded-xl ring-cherry hover:ring-4 focus-visible:ring-4"
                  aria-label={img.alt || `Slika ${img.id}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                  <img src={img.src} srcSet={img.srcSet} sizes="160px" alt="" className="h-full w-full object-cover" loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {hasMore && (
          <button
            type="button"
            disabled={pending}
            onClick={() => load(page + 1)}
            className="mt-4 rounded-full border-2 border-line px-4 py-2 font-semibold hover:border-leaf"
          >
            {pending ? "Učitavanje…" : "Učitaj još"}
          </button>
        )}
      </div>
    </dialog>
  );
}
