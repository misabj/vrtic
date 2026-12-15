import { PageTitle } from "@/components/admin/ui";
import { requireUser } from "@/server/auth/session";
import { saveGroup } from "../../../actions/content";
import { GroupForm } from "../group-form";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function NewGroupPage() {
  await requireUser();
  return (
    <>
      <PageTitle title="Nova grupa" back={{ href: "/admin/grupe", label: "Sve grupe" }} />
      <GroupForm
        action={saveGroup.bind(null, null)}
        isNew
        values={{ name: "", ageLabel: "", summary: "", bodyHtml: "", capacity: null, freeSpots: 0, image: null }}
      />
    </>
  );
}
