"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

/** Google Map loaded only on request: faster page, no third-party cookies until the visitor asks. */
export function MapEmbed({ query }: { query: string }) {
  const [show, setShow] = useState(false);
  const q = encodeURIComponent(query);
  if (show) {
    return (
      <iframe
        title="Mapa: kako da nas pronađete"
        src={`https://maps.google.com/maps?q=${q}&z=16&output=embed`}
        className="aspect-[4/3] w-full rounded-3xl border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    );
  }
  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-3xl bg-danube p-6 text-center">
      <MapPin aria-hidden className="size-9 text-danube-deep" />
      <button type="button" onClick={() => setShow(true)} className="btn btn-secondary">
        Prikaži mapu
      </button>
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${q}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm font-semibold text-danube-deep underline underline-offset-2"
      >
        Otvori u Google mapama
      </a>
    </div>
  );
}
