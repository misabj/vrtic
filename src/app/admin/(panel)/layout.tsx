import { Suspense } from "react";
import { count, eq } from "drizzle-orm";
import { Loader2 } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";

// The panel frame depends on the signed-in user, so it renders per request; pages below stream behind loading.tsx.
export const instant = false;

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<PanelLoading />}>
      <PanelFrame>{children}</PanelFrame>
    </Suspense>
  );
}

async function PanelFrame({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [{ n }] = await getDb().select({ n: count() }).from(schema.messages).where(eq(schema.messages.read, false));
  return (
    <div className="lg:flex">
      <AdminNav userName={user.name} isAdmin={user.role === "admin"} unread={n} />
      <div className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </div>
    </div>
  );
}

function PanelLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center text-pit-muted">
      <Loader2 aria-hidden className="size-6 animate-spin" />
      <span className="sr-only">Učitavanje…</span>
    </div>
  );
}
