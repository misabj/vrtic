import { PageTitle } from "@/components/admin/ui";
import { requireUser } from "@/server/auth/session";
import { saveAlbum } from "../../../actions/albums";
import { AlbumForm } from "../album-form";

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function NewAlbumPage() {
  await requireUser();
  return (
    <>
      <PageTitle title="Novi album" description="Posle čuvanja moći ćete da dodate fotografije." back={{ href: "/admin/galerija", label: "Galerija" }} />
      <AlbumForm action={saveAlbum.bind(null, null)} isNew values={{ title: "", slug: "", description: "", eventDate: "", published: true }} />
    </>
  );
}
