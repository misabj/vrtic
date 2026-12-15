"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Trash2, Upload } from "lucide-react";
import { deleteMedia, updateMediaAlt } from "@/app/admin/actions/media";
import { ACCEPT_IMAGES, uploadImage } from "./upload";
import type { MediaImage } from "@/lib/media";

type Item = MediaImage & { name: string; bytes: number };

function formatBytes(n: number) {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB` : `${Math.round(n / 1024)} KB`;
}

/** Upload area for the image library. */
export function MediaUploader() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ done: number; total: number; errors: string[] } | null>(null);
  const [dragging, setDragging] = useState(false);

  async function upload(files: File[]) {
    if (files.length === 0) return;
    const errors: string[] = [];
    let done = 0;
    setStatus({ done, total: files.length, errors });
    const queue = [...files];
    const worker = async () => {
      for (let file = queue.shift(); file; file = queue.shift()) {
        try {
          await uploadImage(file);
        } catch (e) {
          errors.push(`${file.name}: ${e instanceof Error ? e.message : "greška"}`);
        }
        done += 1;
        setStatus({ done, total: files.length, errors: [...errors] });
      }
    };
    await Promise.all([worker(), worker()]);
    if (fileRef.current) fileRef.current.value = "";
    router.refresh();
  }

  const busy = status !== null && status.done < status.total;
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        void upload([...e.dataTransfer.files].filter((f) => f.type.startsWith("image/")));
      }}
      className={`rounded-3xl border-2 border-dashed p-6 text-center transition-colors ${dragging ? "border-leaf bg-leaf-soft" : "border-line bg-white"}`}
    >
      <input ref={fileRef} type="file" accept={ACCEPT_IMAGES} multiple className="sr-only" id="media-upload" onChange={(e) => void upload([...(e.target.files ?? [])])} disabled={busy} />
      <label htmlFor="media-upload" className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-cherry px-5 py-2 font-semibold text-white hover:bg-cherry-deep">
        {busy ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Upload aria-hidden className="size-4" />}
        Dodaj slike
      </label>
      <p className="mt-2 text-sm text-pit-muted">ili ih prevucite ovde. Slike se same smanjuju i pretvaraju u WebP.</p>
      {status && (
        <div role="status" className="mt-3 text-sm">
          {busy ? `Otpremanje ${status.done + 1} od ${status.total}…` : `Otpremljeno ${status.total - status.errors.length} od ${status.total}.`}
          {status.errors.map((e) => (
            <p key={e} className="text-cherry-deep">
              {e}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function MediaCard({ item }: { item: Item }) {
  const router = useRouter();
  const [alt, setAlt] = useState(item.alt);
  const [savedAlt, setSavedAlt] = useState(item.alt);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const saveAlt = () => {
    if (alt.trim() === savedAlt) return;
    startTransition(async () => {
      const res = await updateMediaAlt(item.id, alt);
      if (res.ok) setSavedAlt(alt.trim());
      else setError("Opis nije sačuvan.");
    });
  };

  return (
    <li className="overflow-hidden rounded-2xl border border-line bg-white">
      <a href={item.src} target="_blank" className="block aspect-[4/3] bg-blossom" style={{ backgroundImage: `url(${item.placeholder})`, backgroundSize: "cover" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
        <img src={item.src} srcSet={item.srcSet} sizes="240px" alt={item.alt} loading="lazy" className="h-full w-full object-cover" />
      </a>
      <div className="space-y-2 p-3">
        <p className="truncate text-xs text-pit-muted" title={item.name}>
          {item.width}×{item.height} · {formatBytes(item.bytes)}
        </p>
        <label className="block">
          <span className="sr-only">Opis slike</span>
          <input
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            onBlur={saveAlt}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), saveAlt())}
            placeholder="Opis slike (za slepe i Google)"
            maxLength={200}
            className="w-full rounded-lg border border-line px-2 py-1.5 text-sm outline-none focus:border-leaf"
          />
        </label>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-leaf-deep">{pending ? "Čuvanje…" : alt.trim() === savedAlt && savedAlt ? <Check aria-label="Sačuvano" className="size-4" /> : null}</span>
          <button
            type="button"
            onClick={() => {
              if (!window.confirm("Obrisati sliku? Ovo se ne može vratiti.")) return;
              setError(null);
              startTransition(async () => {
                const res = await deleteMedia(item.id);
                if (!res.ok) setError(res.error ?? "Brisanje nije uspelo.");
                else router.refresh();
              });
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-cherry-deep hover:bg-blossom"
          >
            <Trash2 aria-hidden className="size-3.5" /> Obriši
          </button>
        </div>
        {error && (
          <p role="alert" className="text-xs text-cherry-deep">
            {error}
          </p>
        )}
      </div>
    </li>
  );
}

export function MediaGrid({ items }: { items: Item[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((item) => (
        <MediaCard key={item.id} item={item} />
      ))}
    </ul>
  );
}
