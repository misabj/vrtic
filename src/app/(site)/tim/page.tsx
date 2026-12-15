import { ContentPage } from "@/components/site/content-page";
import { Picture } from "@/components/site/picture";
import { pageMetadata } from "@/server/content/metadata";
import { getTeam } from "@/server/content/queries";

export function generateMetadata() {
  return pageMetadata("tim", "/tim");
}

const tints = ["bg-blossom text-cherry-deep", "bg-leaf-soft text-leaf-deep", "bg-danube text-danube-deep"];

export default async function Page() {
  const team = await getTeam();
  return (
    <ContentPage slug="tim" bodyFirst={false}>
      {team.length > 0 && (
        <>
          <h2 className="mb-8 text-3xl">Naš tim</h2>
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((m, i) => {
              const initials = m.name
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0])
                .join("");
              return (
                <li key={m.id}>
                  <div className={`aspect-square overflow-hidden rounded-[var(--radius-blob)] ${tints[i % tints.length]}`}>
                    {m.photo ? (
                      <Picture image={m.photo} sizes="(min-width: 1024px) 260px, 45vw" fill alt={m.name} />
                    ) : (
                      <span aria-hidden className="flex h-full items-center justify-center font-display text-5xl font-bold">
                        {initials}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 text-xl">{m.name}</h3>
                  <p className="text-pit-muted">{m.role}</p>
                  {m.bio && <p className="mt-2 text-sm">{m.bio}</p>}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </ContentPage>
  );
}
