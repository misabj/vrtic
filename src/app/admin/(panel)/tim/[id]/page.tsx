import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { Trash2 } from "lucide-react";
import { PageTitle } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireUser } from "@/server/auth/session";
import { getDb, schema } from "@/server/db";
import { loadMedia } from "@/server/content/media-repo";
import { deleteTeamMember, saveTeamMember } from "../../../actions/content";
import { MemberForm } from "../member-form";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function EditMemberPage({ params }: PageProps<"/admin/tim/[id]">) {
  await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [member] = await getDb().select().from(schema.teamMembers).where(eq(schema.teamMembers.id, id));
  if (!member) notFound();

  return (
    <>
      <PageTitle
        title={member.name}
        back={{ href: "/admin/tim", label: "Ceo tim" }}
        action={
          <ConfirmButton
            action={deleteTeamMember.bind(null, member.id)}
            confirmText={`Ukloniti „${member.name}“ iz tima?`}
            className="rounded-full border-2 border-cherry-soft bg-white px-4 py-2 font-semibold text-cherry-deep hover:bg-blossom"
          >
            <Trash2 aria-hidden className="size-4" /> Obriši
          </ConfirmButton>
        }
      />
      <MemberForm
        action={saveTeamMember.bind(null, member.id)}
        isNew={false}
        values={{ name: member.name, role: member.role, bio: member.bio, visible: member.visible, photo: await loadMedia(member.photoId) }}
      />
    </>
  );
}
