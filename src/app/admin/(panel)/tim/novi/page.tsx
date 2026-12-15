import { PageTitle } from "@/components/admin/ui";
import { requireUser } from "@/server/auth/session";
import { saveTeamMember } from "../../../actions/content";
import { MemberForm } from "../member-form";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function NewMemberPage() {
  await requireUser();
  return (
    <>
      <PageTitle title="Novi član tima" back={{ href: "/admin/tim", label: "Ceo tim" }} />
      <MemberForm action={saveTeamMember.bind(null, null)} isNew values={{ name: "", role: "", bio: "", visible: true, photo: null }} />
    </>
  );
}
