import Link from "next/link";
import { CherryStage, type GrowthStage } from "./cherry";
import { freeSpotsLabel } from "@/lib/format";
import type { AgeGroupContent } from "@/server/content/queries";

type Props = { groups: AgeGroupContent[]; showSpots?: boolean };

/** The six age groups as the growth of a cherry, from blossom to a ripe pair. */
export function GrowthPath({ groups, showSpots = true }: Props) {
  return (
    <ol className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-3">
      <svg
        aria-hidden
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-[2.6rem] left-[6%] hidden h-10 w-[88%] lg:block"
      >
        <path
          d="M0 20C100 0 200 40 300 20S500 0 600 20 800 40 900 20 1100 0 1200 20"
          fill="none"
          stroke="#c9a78f"
          strokeWidth="4"
          strokeDasharray="2 12"
          strokeLinecap="round"
        />
      </svg>
      {groups.map((g, i) => (
        <li key={g.id} className="relative">
          <Link
            href={`/program#${g.slug}`}
            className="group flex h-full flex-row items-start gap-4 rounded-3xl p-3 transition-colors hover:bg-blossom lg:flex-col lg:items-center lg:p-4 lg:text-center"
          >
            <span className="relative flex size-[4.5rem] shrink-0 items-center justify-center rounded-full border-2 border-line bg-white transition-transform group-hover:-translate-y-1 lg:size-24">
              <CherryStage stage={Math.min(i, 5) as GrowthStage} className="size-12 lg:size-16" />
            </span>
            <span>
              <span className="block font-display text-lg leading-tight font-bold">{g.name}</span>
              <span className="mt-0.5 block text-pit-muted">{g.ageLabel}</span>
              {showSpots && (
                <span
                  className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-sm font-semibold ${
                    g.freeSpots > 0 ? "bg-leaf-soft text-leaf-deep" : "bg-line text-pit-muted"
                  }`}
                >
                  {freeSpotsLabel(g.freeSpots)}
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
