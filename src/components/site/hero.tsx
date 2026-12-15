import Link from "next/link";
import { Phone } from "lucide-react";
import { Picture } from "./picture";
import { CherryMascot } from "./cherry";
import { telHref } from "@/lib/nav";
import type { MediaImage } from "@/lib/media";

type Props = {
  title: string;
  text: string;
  image: MediaImage | null;
  phone: string | null;
  enrollmentOpen: boolean;
};

/**
 * Home hero. The one orchestrated motion on the site: a cherry branch draws itself
 * over the photo and the cherries pop in, one after another.
 */
export function Hero({ title, text, image, phone, enrollmentOpen }: Props) {
  return (
    <section className="relative overflow-hidden">
      <div className="container-page grid items-center gap-10 pt-10 pb-16 md:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-24">
        <div className="relative z-10">
          {enrollmentOpen && (
            <Link
              href="/upis"
              className="mb-6 inline-flex items-center gap-2 rounded-full bg-leaf-soft py-1.5 pr-4 pl-1.5 text-sm font-semibold text-leaf-deep transition-colors hover:bg-leaf hover:text-white"
            >
              <span className="rounded-full bg-leaf px-2.5 py-0.5 text-white">Upis</span>
              Slobodna mesta za ovu godinu
            </Link>
          )}
          <h1 className="text-[2.6rem] text-pit sm:text-6xl lg:text-[4.1rem]">{title}</h1>
          <p className="mt-6 max-w-xl text-lg text-pit-muted sm:text-xl">{text}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/kontakt#poseta" className="btn btn-primary text-lg">
              Zakažite posetu
            </Link>
            {phone && (
              <a href={telHref(phone)} className="btn btn-secondary text-lg">
                <Phone aria-hidden className="size-5" />
                {phone}
              </a>
            )}
          </div>
        </div>

        <div className="relative mx-auto mt-12 w-full max-w-xl sm:mt-14 lg:mt-0 lg:max-w-none">
          <div className="absolute -inset-6 -z-10 rounded-[var(--radius-blob)] bg-blossom" aria-hidden />
          <div className="relative aspect-[4/3.4] overflow-hidden rounded-[var(--radius-blob)] shadow-[0_30px_60px_-30px_rgba(142,16,39,0.45)]">
            {image ? (
              <Picture image={image} sizes="(min-width: 1024px) 560px, 92vw" fill priority />
            ) : (
              <div className="h-full w-full bg-cherry-soft" />
            )}
          </div>
          <Branch />
          <div className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-full bg-white py-2 pr-5 pl-2 shadow-lg sm:-left-8">
            <CherryMascot className="size-11" />
            <p className="text-sm leading-tight font-semibold">
              Od 2009. godine
              <span className="block font-normal text-pit-muted">u Višnjičkoj Banji</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Branch() {
  const cherries = [
    { x: 118, y: 92, delay: "1.0s" },
    { x: 214, y: 66, delay: "1.25s" },
    { x: 330, y: 82, delay: "1.5s" },
  ];
  return (
    <svg
      viewBox="0 0 420 150"
      aria-hidden
      className="pointer-events-none absolute -top-14 -right-4 w-[80%] overflow-visible sm:-top-16"
    >
      <path
        d="M410 18C330 10 260 40 190 34S70 30 8 70"
        fill="none"
        stroke="#6b3b1f"
        strokeWidth="7"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        className="animate-draw"
      />
      {[
        { d: "M300 20c10-22 40-30 62-18-12 20-40 26-62 18Z", delay: "0.6s" },
        { d: "M150 34c-6-24 14-44 40-44 2 24-16 42-40 44Z", delay: "0.8s" },
        { d: "M62 50c-18-14-20-38-6-54 18 12 22 36 6 54Z", delay: "0.9s" },
      ].map((leaf) => (
        <path
          key={leaf.d}
          d={leaf.d}
          fill="#3fa34d"
          className="animate-pop"
          style={{ animationDelay: leaf.delay, transformBox: "fill-box", transformOrigin: "center" }}
        />
      ))}
      {cherries.map((c) => (
        <g key={c.x} className="animate-pop" style={{ animationDelay: c.delay, transformBox: "fill-box", transformOrigin: "top" }}>
          <g className="animate-sway" style={{ transformBox: "fill-box", transformOrigin: "top center" }}>
            <path
              d={`M${c.x} ${c.y - 60}c-2 20-10 34-18 46M${c.x} ${c.y - 60}c4 20 12 34 18 46`}
              fill="none"
              stroke="#6b3b1f"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx={c.x - 20} cy={c.y} r="17" fill="#c41e3a" />
            <circle cx={c.x + 20} cy={c.y + 4} r="17" fill="#a8182f" />
            <ellipse cx={c.x - 26} cy={c.y - 6} rx="5" ry="3" fill="#fff" opacity="0.55" />
            <ellipse cx={c.x + 14} cy={c.y - 2} rx="5" ry="3" fill="#fff" opacity="0.45" />
          </g>
        </g>
      ))}
    </svg>
  );
}
