"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Check, CircleAlert, Loader2, Star, Trash2, Upload } from "lucide-react";
import {
  albumPhotosChanged,
  removeAlbumPhotos,
  reorderAlbumPhotos,
  setAlbumCover,
  updatePhotoCaption,
} from "@/app/admin/actions/albums";
import { ACCEPT_IMAGES, uploadImage } from "./upload";
import type { MediaImage } from "@/lib/media";

type Photo = { id: number; mediaId: number; caption: string; image: MediaImage };
type UploadItem = { key: string; name: string; progress: number; error?: string; done?: boolean };

export function AlbumPhotos({ albumId, photos, coverId }: { albumId: number; photos: Photo[]; coverId: number | null }) {
  const router = useRouter();
  const [order, setOrder] = useState(photos);
  const [lastPhotos, setLastPhotos] = useState(photos);
  if (photos !== lastPhotos) {
    setLastPhotos(photos);
    setOrder(photos);
  }
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [dragOver, setDragOver] = useState(false);
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFiles(list: FileList | File[]) {
    const files = Array.from(list).filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (files.length === 0) return;
    const items = files.map((f, i) => ({ key: `${Date.now()}-${i}-${f.name}`, name: f.name, progress: 0 }));
    setUploads((u) => [...u, ...items]);
    // Two at a time: fast, without overloading shared hosting.
    let next = 0;
    const worker = async () => {
      while (next < files.length) {
        const i = next++;
        try {
          await uploadImage(files[i], {
            albumId,
            onProgress: (p) => setUploads((u) => u.map((x) => (x.key === items[i].key ? { ...x, progress: p } : x))),
          });
          setUploads((u) => u.map((x) => (x.key === items[i].key ? { ...x, progress: 1, done: true } : x)));
        } catch (e) {
          const error = e instanceof Error ? e.message : "Greška";
          setUploads((u) => u.map((x) => (x.key === items[i].key ? { ...x, error } : x)));
        }
      }
    };
    await Promise.all([worker(), worker()]);
    await albumPhotosChanged();
    router.refresh();
    setUploads((u) => u.filter((x) => x.error));
    if (fileRef.current) fileRef.current.value = "";
  }

  function move(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
    startTransition(() => reorderAlbumPhotos(albumId, next.map((p) => p.id)));
  }

  function toggle(id: number) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  function removeSelected() {
    if (!window.confirm(`Ukloniti ${selected.size} fotografija iz albuma? Ostaće u biblioteci slika.`)) return;
    const ids = [...selected];
    setOrder((o) => o.filter((p) => !selected.has(p.id)));
    setSelected(new Set());
    startTransition(async () => {
      await removeAlbumPhotos(albumId, ids);
      router.refresh();
    });
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed p-8 text-center transition-colors ${
          dragOver ? "border-leaf bg-leaf-soft" : "border-line bg-white"
        }`}
      >
        <Upload aria-hidden className="size-8 text-leaf" />
        <p className="font-semibold">Prevucite fotografije ovde ili</p>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="rounded-full bg-leaf px-5 py-2.5 font-semibold text-white hover:bg-leaf-deep"
        >
          Izaberite fotografije
        </button>
        <p className="text-sm text-pit-muted">Možete izabrati više odjednom. Automatski se smanjuju i pretvaraju u WebP.</p>
        <input
          ref={fileRef}
          type="file"
          accept={ACCEPT_IMAGES}
          multiple
          className="hidden"
          onChange={(e) => e.target.files && void handleFiles(e.target.files)}
        />
      </div>

      {uploads.length > 0 && (
        <ul className="mt-4 space-y-2" aria-live="polite">
          {uploads.map((u) => (
            <li key={u.key} className="flex items-center gap-3 rounded-xl bg-white px-4 py-2 text-sm">
              {u.error ? (
                <CircleAlert aria-hidden className="size-4 text-cherry" />
              ) : u.done ? (
                <Check aria-hidden className="size-4 text-leaf" />
              ) : (
                <Loader2 aria-hidden className="size-4 animate-spin" />
              )}
              <span className="flex-1 truncate">{u.name}</span>
              {u.error ? (
                <span className="text-cherry-deep">{u.error}</span>
              ) : (
                <span className="tabular-nums text-pit-muted">{u.progress < 1 ? `${Math.round(u.progress * 100)}%` : "Obrađujem…"}</span>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 flex items-center justify-between gap-3">
        <h2 className="text-xl">
          Fotografije <span className="text-pit-muted">({order.length})</span>
        </h2>
        {selected.size > 0 && (
          <button
            type="button"
            onClick={removeSelected}
            className="inline-flex items-center gap-2 rounded-full border-2 border-cherry-soft bg-white px-4 py-2 text-sm font-semibold text-cherry-deep hover:bg-blossom"
          >
            <Trash2 aria-hidden className="size-4" /> Ukloni izabrane ({selected.size})
          </button>
        )}
        {pending && <Loader2 aria-label="Čuvam" className="size-5 animate-spin text-pit-muted" />}
      </div>

      {order.length === 0 ? (
        <p className="mt-3 text-pit-muted">Album je prazan. Dodajte fotografije iznad.</p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {order.map((p, i) => (
            <li key={p.id} className={`overflow-hidden rounded-2xl border-2 bg-white ${selected.has(p.id) ? "border-cherry" : "border-line"}`}>
              <div className="relative aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                <img src={p.image.src} srcSet={p.image.srcSet} sizes="300px" alt={p.image.alt} className="h-full w-full object-cover" loading="lazy" />
                <label className="absolute top-2 left-2 flex items-center gap-2 rounded-full bg-white/90 px-2.5 py-1 text-sm font-semibold">
                  <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggle(p.id)} className="size-4 accent-cherry" />
                  Izaberi
                </label>
                {coverId === p.mediaId && (
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-cherry px-2.5 py-1 text-xs font-bold text-white">
                    <Star aria-hidden className="size-3" /> Naslovna
                  </span>
                )}
              </div>
              <div className="space-y-2 p-3">
                <CaptionInput photoId={p.id} initial={p.caption} />
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => move(i, -1)}
                      disabled={i === 0}
                      aria-label="Pomeri ranije"
                      className="inline-flex size-9 items-center justify-center rounded-lg border border-line hover:bg-blossom disabled:opacity-30"
                    >
                      <ArrowUp aria-hidden className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(i, 1)}
                      disabled={i === order.length - 1}
                      aria-label="Pomeri kasnije"
                      className="inline-flex size-9 items-center justify-center rounded-lg border border-line hover:bg-blossom disabled:opacity-30"
                    >
                      <ArrowDown aria-hidden className="size-4" />
                    </button>
                  </div>
                  {coverId !== p.mediaId && (
                    <button
                      type="button"
                      onClick={() =>
                        startTransition(async () => {
                          await setAlbumCover(albumId, p.mediaId);
                          router.refresh();
                        })
                      }
                      className="rounded-full px-3 py-1.5 text-sm font-semibold text-leaf-deep hover:bg-leaf-soft"
                    >
                      Postavi kao naslovnu
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CaptionInput({ photoId, initial }: { photoId: number; initial: string }) {
  const [value, setValue] = useState(initial);
  const [savedValue, setSavedValue] = useState(initial);
  const [pending, startTransition] = useTransition();
  return (
    <input
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => {
        if (value === savedValue) return;
        startTransition(async () => {
          await updatePhotoCaption(photoId, value);
          setSavedValue(value);
        });
      }}
      maxLength={200}
      placeholder="Opis (nije obavezno)"
      aria-label="Opis fotografije"
      className={`w-full rounded-lg border-2 border-line px-2.5 py-1.5 text-sm outline-none focus:border-leaf ${pending ? "opacity-60" : ""}`}
    />
  );
}
