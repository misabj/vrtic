import Link from "next/link";
import { asc } from "drizzle-orm";
import { Plus, Star } from "lucide-react";
import { EmptyState, PageTitle, PrimaryLink } from "@/components/admin/ui";
import { MoveButtons } from "@/components/admin/move-buttons";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { formatPrice } from "@/lib/format";
import { moveItem } from "../../actions/content";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function AdminPricesPage() {
  await requireUser();
  const plans = await getDb().select().from(schema.pricePlans).orderBy(asc(schema.pricePlans.sort), asc(schema.pricePlans.id));

  return (
    <>
      <PageTitle
        title="Cene"
        description="Kartice sa cenama na stranici Cene. Tekst iznad kartica menjate u delu Stranice."
        action={
          <PrimaryLink href="/admin/cene/nova">
            <Plus aria-hidden className="size-4" /> Nova cena
          </PrimaryLink>
        }
      />
      {plans.length === 0 ? (
        <EmptyState title="Još nema cena" action={<PrimaryLink href="/admin/cene/nova">Nova cena</PrimaryLink>} />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
          {plans.map((p, i) => (
            <li key={p.id} className="flex items-center gap-4 px-4 py-3">
              <div className="min-w-0 flex-1">
                <Link href={`/admin/cene/${p.id}`} className="inline-flex items-center gap-2 font-semibold hover:text-cherry-deep hover:underline">
                  {p.name}
                  {p.highlighted && <Star aria-label="Istaknuto" className="size-4 fill-cherry text-cherry" />}
                </Link>
                <p className="truncate text-sm text-pit-muted">{p.audience}</p>
              </div>
              <p className="whitespace-nowrap font-semibold">
                {formatPrice(p.price)} <span className="font-normal text-pit-muted">/ {p.period}</span>
              </p>
              <MoveButtons
                index={i}
                total={plans.length}
                onUp={moveItem.bind(null, "prices", p.id, -1)}
                onDown={moveItem.bind(null, "prices", p.id, 1)}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
