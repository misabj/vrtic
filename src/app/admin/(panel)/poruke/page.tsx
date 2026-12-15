import Link from "next/link";
import { and, count, desc, eq, like, or, type SQL } from "drizzle-orm";
import { Mail, Phone, Search, Trash2 } from "lucide-react";
import { EmptyState, PageTitle, Pagination, pageParam, textParam } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { formatDateTime } from "@/lib/format";
import { deleteMessage, setMessageRead } from "../../actions/messages";

const PAGE_SIZE = 20;
const filters = [
  { value: "", label: "Sve" },
  { value: "neprocitane", label: "Nepročitane" },
  { value: "poseta", label: "Zahtevi za posetu" },
  { value: "kontakt", label: "Poruke" },
];

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function MessagesPage({ searchParams }: PageProps<"/admin/poruke">) {
  await requireUser();
  const sp = await searchParams;
  const q = textParam(sp.q);
  const filter = textParam(sp.filter);
  const page = pageParam(sp.strana);

  const where: SQL[] = [];
  if (filter === "neprocitane") where.push(eq(schema.messages.read, false));
  if (filter === "poseta" || filter === "kontakt") where.push(eq(schema.messages.kind, filter));
  if (q) {
    const pattern = `%${q}%`;
    where.push(
      or(
        like(schema.messages.name, pattern),
        like(schema.messages.email, pattern),
        like(schema.messages.phone, pattern),
        like(schema.messages.body, pattern),
      )!,
    );
  }
  const condition = where.length ? and(...where) : undefined;
  const db = getDb();
  const [[total], rows] = await Promise.all([
    db.select({ n: count() }).from(schema.messages).where(condition),
    db
      .select()
      .from(schema.messages)
      .where(condition)
      .orderBy(desc(schema.messages.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
  ]);
  const pageCount = Math.max(1, Math.ceil(total.n / PAGE_SIZE));

  return (
    <>
      <PageTitle title="Poruke" description="Poruke i zahtevi za posetu poslati preko sajta." />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter">
          {filters.map((f) => (
            <Link
              key={f.value}
              href={f.value ? `/admin/poruke?filter=${f.value}${q ? `&q=${encodeURIComponent(q)}` : ""}` : `/admin/poruke${q ? `?q=${encodeURIComponent(q)}` : ""}`}
              aria-current={filter === f.value ? "true" : undefined}
              className="rounded-full border-2 border-line bg-white px-3.5 py-1.5 text-sm font-semibold aria-[current=true]:border-cherry aria-[current=true]:bg-cherry aria-[current=true]:text-white"
            >
              {f.label}
            </Link>
          ))}
        </div>
        <form className="relative" role="search">
          {filter && <input type="hidden" name="filter" value={filter} />}
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-pit-muted" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Pretraga…"
            aria-label="Pretraži poruke"
            className="w-full rounded-full border-2 border-line bg-white py-2 pr-4 pl-9 outline-none focus:border-leaf sm:w-64"
          />
        </form>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="Nema poruka" text={q || filter ? "Nijedna poruka ne odgovara pretrazi." : "Kad neko pošalje poruku sa sajta, pojaviće se ovde."} />
      ) : (
        <ul className="space-y-3">
          {rows.map((m) => (
            <li key={m.id} className={`rounded-3xl border bg-white p-5 ${m.read ? "border-line" : "border-cherry-soft shadow-sm"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex flex-wrap items-center gap-2">
                    {!m.read && <span className="size-2.5 rounded-full bg-cherry" aria-label="Nepročitano" />}
                    <span className="font-semibold">{m.name}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${m.kind === "poseta" ? "bg-leaf-soft text-leaf-deep" : "bg-danube text-danube-deep"}`}
                    >
                      {m.kind === "poseta" ? "Poseta" : "Poruka"}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-pit-muted">{formatDateTime(m.createdAt)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <ConfirmButton
                    action={setMessageRead.bind(null, m.id, !m.read)}
                    className="rounded-full border-2 border-line px-3 py-1.5 text-sm font-semibold hover:border-leaf"
                  >
                    {m.read ? "Označi kao nepročitano" : "Označi kao pročitano"}
                  </ConfirmButton>
                  <ConfirmButton
                    action={deleteMessage.bind(null, m.id)}
                    confirmText={`Obrisati poruku od ${m.name}? Ovo se ne može vratiti.`}
                    ariaLabel={`Obriši poruku od ${m.name}`}
                    className="rounded-full border-2 border-cherry-soft px-3 py-1.5 text-sm font-semibold text-cherry-deep hover:bg-blossom"
                  >
                    <Trash2 aria-hidden className="size-4" />
                  </ConfirmButton>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                {m.phone && (
                  <a href={`tel:${m.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1.5 font-semibold text-leaf-deep hover:underline">
                    <Phone aria-hidden className="size-4" /> {m.phone}
                  </a>
                )}
                {m.email && (
                  <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 font-semibold text-leaf-deep hover:underline">
                    <Mail aria-hidden className="size-4" /> {m.email}
                  </a>
                )}
              </div>
              {(m.childAge || m.preferredDate) && (
                <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  {m.childAge && (
                    <div className="flex gap-1.5">
                      <dt className="text-pit-muted">Uzrast deteta:</dt>
                      <dd className="font-semibold">{m.childAge}</dd>
                    </div>
                  )}
                  {m.preferredDate && (
                    <div className="flex gap-1.5">
                      <dt className="text-pit-muted">Termin:</dt>
                      <dd className="font-semibold">{m.preferredDate}</dd>
                    </div>
                  )}
                </dl>
              )}
              {m.body && <p className="mt-3 whitespace-pre-line">{m.body}</p>}
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} pageCount={pageCount} basePath="/admin/poruke" params={{ q, filter }} />
    </>
  );
}
