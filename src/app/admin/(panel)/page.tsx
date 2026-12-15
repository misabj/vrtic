import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { CalendarClock, FileText, Images, Mail, Newspaper, Sprout } from "lucide-react";
import { Card, PageTitle } from "@/components/admin/ui";
import { ActionForm, FormStatus, SubmitButton } from "@/components/admin/form";
import { refreshPublicSite } from "../actions/content";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { formatDateTime, freeSpotsLabel } from "@/lib/format";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function DashboardPage() {
  const user = await requireUser();
  const db = getDb();
  const [[unread], [posts], [albums], [photos], latest, groups] = await Promise.all([
    db.select({ n: count() }).from(schema.messages).where(eq(schema.messages.read, false)),
    db.select({ n: count() }).from(schema.posts),
    db.select({ n: count() }).from(schema.albums),
    db.select({ n: count() }).from(schema.albumPhotos),
    db.select().from(schema.messages).orderBy(desc(schema.messages.createdAt)).limit(5),
    db.select().from(schema.ageGroups).orderBy(schema.ageGroups.sort),
  ]);

  const quick = [
    { href: "/admin/vesti/nova", label: "Nova vest", icon: Newspaper },
    { href: "/admin/galerija", label: "Dodaj fotografije", icon: Images },
    { href: "/admin/grupe", label: "Slobodna mesta", icon: Sprout },
    { href: "/admin/stranice", label: "Izmeni tekstove", icon: FileText },
    { href: "/admin/raspored", label: "Dnevni raspored", icon: CalendarClock },
  ];

  return (
    <>
      <PageTitle title={`Zdravo, ${user.name}`} description="Ovde menjate sve na sajtu. Izmene su vidljive odmah posle čuvanja." />

      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/admin/poruke?filter=neprocitane" className="rounded-3xl bg-cherry p-5 text-white hover:bg-cherry-deep">
          <Mail aria-hidden className="size-6" />
          <p className="mt-3 font-display text-4xl font-bold">{unread.n}</p>
          <p>nepročitanih poruka</p>
        </Link>
        <Link href="/admin/vesti" className="rounded-3xl border border-line bg-white p-5 hover:border-leaf">
          <Newspaper aria-hidden className="size-6 text-leaf" />
          <p className="mt-3 font-display text-4xl font-bold">{posts.n}</p>
          <p className="text-pit-muted">vesti</p>
        </Link>
        <Link href="/admin/galerija" className="rounded-3xl border border-line bg-white p-5 hover:border-leaf">
          <Images aria-hidden className="size-6 text-leaf" />
          <p className="mt-3 font-display text-4xl font-bold">{photos.n}</p>
          <p className="text-pit-muted">fotografija u {albums.n} albuma</p>
        </Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card title="Najnovije poruke">
          {latest.length === 0 ? (
            <p className="text-pit-muted">Još nema poruka sa sajta.</p>
          ) : (
            <ul className="divide-y divide-line">
              {latest.map((m) => (
                <li key={m.id} className="flex items-start gap-3 py-3">
                  <span className={`mt-2 size-2.5 shrink-0 rounded-full ${m.read ? "bg-line" : "bg-cherry"}`} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {m.name}{" "}
                      <span className="font-normal text-pit-muted">
                        {m.kind === "poseta" ? "želi posetu" : "šalje poruku"}
                      </span>
                    </p>
                    <p className="truncate text-sm text-pit-muted">{m.body || m.phone || m.email}</p>
                  </div>
                  <time className="shrink-0 text-sm text-pit-muted">{formatDateTime(m.createdAt)}</time>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/poruke" className="mt-3 inline-block font-semibold text-cherry-deep hover:underline">
            Sve poruke
          </Link>
        </Card>

        <div className="space-y-6">
          <Card title="Brze radnje">
            <ul className="grid gap-2">
              {quick.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link href={href} className="flex items-center gap-3 rounded-xl bg-blossom/60 px-4 py-3 font-semibold hover:bg-blossom">
                    <Icon aria-hidden className="size-5 text-cherry" /> {label}
                  </Link>
                </li>
              ))}
            </ul>
            <ActionForm action={refreshPublicSite} className="mt-4 space-y-2 border-t border-line pt-4">
              <p className="text-sm text-pit-muted">Izmene se na sajtu vide odmah. Ako nešto ipak deluje staro, osvežite sajt.</p>
              <SubmitButton variant="secondary">Osveži sajt</SubmitButton>
              <FormStatus />
            </ActionForm>
          </Card>
          <Card title="Slobodna mesta">
            <ul className="space-y-1.5 text-sm">
              {groups.map((g) => (
                <li key={g.id} className="flex justify-between gap-3">
                  <span>{g.name}</span>
                  <span className={g.freeSpots > 0 ? "font-semibold text-leaf-deep" : "text-pit-muted"}>
                    {freeSpotsLabel(g.freeSpots)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
