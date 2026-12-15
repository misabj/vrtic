import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Trash2 } from "lucide-react";
import { PageTitle } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { loadMedia } from "@/server/content/media-repo";
import { deleteGroup, saveGroup } from "../../../actions/content";
import { GroupForm } from "../group-form";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function EditGroupPage({ params }: PageProps<"/admin/grupe/[id]">) {
  await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [group] = await getDb().select().from(schema.ageGroups).where(eq(schema.ageGroups.id, id));
  if (!group) notFound();

  return (
    <>
      <PageTitle
        title={group.name}
        back={{ href: "/admin/grupe", label: "Sve grupe" }}
        action={
          <ConfirmButton
            action={deleteGroup.bind(null, group.id)}
            confirmText={`Obrisati grupu „${group.name}“?`}
            className="rounded-full border-2 border-cherry-soft bg-white px-4 py-2 font-semibold text-cherry-deep hover:bg-blossom"
          >
            <Trash2 aria-hidden className="size-4" /> Obriši
          </ConfirmButton>
        }
      />
      <GroupForm
        action={saveGroup.bind(null, group.id)}
        isNew={false}
        values={{
          name: group.name,
          ageLabel: group.ageLabel,
          summary: group.summary,
          bodyHtml: group.bodyHtml,
          capacity: group.capacity,
          freeSpots: group.freeSpots,
          image: await loadMedia(group.imageId),
        }}
      />
    </>
  );
}
