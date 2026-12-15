"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { MediaImage } from "@/lib/media";

type Photo = { id: number; caption: string; image: MediaImage };

/** Photo grid with an accessible full-screen viewer (keyboard and swipe). */
export function LightboxGallery({ photos, albumTitle }: { photos: Photo[]; albumTitle: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const close = useCallback(() => {
    dialogRef.current?.close();
  }, []);
  const step = useCallback(
    (delta: number) => setIndex((i) => (i === null ? i : (i + delta + photos.length) % photos.length)),
    [photos.length],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      setIndex((i) => {
        if (i !== null) triggerRefs.current[i]?.focus();
        return null;
      });
    };
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, step]);

  const current = index !== null ? photos[index] : null;

  return (
    <>
      <ul className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
        {photos.map((p, i) => (
          <li key={p.id} className="mb-3 break-inside-avoid sm:mb-4">
            <button
              ref={(el) => {
                triggerRefs.current[i] = el;
              }}
              type="button"
              onClick={() => open(i)}
              className="group block w-full overflow-hidden rounded-2xl"
              aria-label={`Otvori fotografiju ${i + 1} od ${photos.length}${p.caption ? `: ${p.caption}` : ""}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-generated WebP variants */}
              <img
                src={p.image.src}
                srcSet={p.image.srcSet}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                width={p.image.width}
                height={p.image.height}
                alt={p.image.alt}
                loading={i < 8 ? "eager" : "lazy"}
                decoding="async"
                className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]"
                style={{ backgroundImage: `url(${p.image.placeholder})`, backgroundSize: "cover" }}
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={`${albumTitle}: pregled fotografija`}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-pit/95 p-0 text-white backdrop:bg-pit/80"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {current && index !== null && (
          <div
            className="flex h-full flex-col"
            onTouchStart={(e) => {
              touchX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            <div className="flex items-center justify-between p-4">
              <p className="text-sm text-white/70" aria-live="polite">
                {index + 1} / {photos.length}
              </p>
              <button
                type="button"
                onClick={close}
                className="inline-flex size-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                aria-label="Zatvori"
              >
                <X aria-hidden />
              </button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-generated WebP variants */}
              <img
                key={current.id}
                src={current.image.src}
                srcSet={current.image.srcSet}
                sizes="100vw"
                alt={current.image.alt}
                className="max-h-full max-w-full rounded-xl object-contain"
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    className="absolute top-1/2 left-3 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
                    aria-label="Prethodna fotografija"
                  >
                    <ChevronLeft aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className="absolute top-1/2 right-3 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
                    aria-label="Sledeća fotografija"
                  >
                    <ChevronRight aria-hidden />
                  </button>
                </>
              )}
            </div>
            {current.caption && <p className="px-4 pb-6 text-center text-white/85">{current.caption}</p>}
          </div>
        )}
      </dialog>
    </>
  );
}
