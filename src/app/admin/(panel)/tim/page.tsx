import Link from "next/link";
import { asc } from "drizzle-orm";
import { Plus } from "lucide-react";
import { EmptyState, PageTitle, PrimaryLink, StatusPill } from "@/components/admin/ui";
import { MoveButtons } from "@/components/admin/move-buttons";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { loadMediaMap } from "@/server/content/media-repo";
import { moveItem } from "../../actions/content";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] ?? "")
    .join("")
    .toUpperCase();
}

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function AdminTeamPage() {
  await requireUser();
  const members = await getDb().select().from(schema.teamMembers).orderBy(asc(schema.teamMembers.sort), asc(schema.teamMembers.id));
  const photos = await loadMediaMap(members.map((m) => m.photoId));

  return (
    <>
      <PageTitle
        title="Tim"
        description="Ljudi koji rade u vrtiću. Redosled ovde je redosled na stranici Tim."
        action={
          <PrimaryLink href="/admin/tim/novi">
            <Plus aria-hidden className="size-4" /> Dodaj člana
          </PrimaryLink>
        }
      />
      {members.length === 0 ? (
        <EmptyState title="Tim je prazan" text="Dodajte vaspitače i ostale zaposlene." action={<PrimaryLink href="/admin/tim/novi">Dodaj člana</PrimaryLink>} />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
          {members.map((m, i) => {
            const photo = m.photoId ? photos.get(m.photoId) : undefined;
            return (
              <li key={m.id} className="flex items-center gap-4 px-4 py-3">
                <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-blossom font-display font-bold text-cherry-deep">
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                  {photo ? <img src={photo.src} srcSet={photo.srcSet} sizes="48px" alt="" className="h-full w-full object-cover" /> : initials(m.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/tim/${m.id}`} className="font-semibold hover:text-cherry-deep hover:underline">
                    {m.name}
                  </Link>
                  <p className="truncate text-sm text-pit-muted">{m.role}</p>
                </div>
                {!m.visible && <StatusPill on={false} onLabel="" offLabel="Sakriven" />}
                <MoveButtons
                  index={i}
                  total={members.length}
                  onUp={moveItem.bind(null, "team", m.id, -1)}
                  onDown={moveItem.bind(null, "team", m.id, 1)}
                />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
