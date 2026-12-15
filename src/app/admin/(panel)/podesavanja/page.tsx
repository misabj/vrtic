import { PageTitle } from "@/components/admin/ui";
import { ActionForm, Checkbox, Field, FormStatus, SubmitButton, TextArea } from "@/components/admin/form";
import { ImagePicker } from "@/components/admin/image-picker";
import { RowsEditor } from "@/components/admin/rows-editor";
import { requireUser } from "@/server/auth/session";
import { readSettings } from "@/server/content/queries";
import { loadMedia } from "@/server/content/media-repo";
import { saveSettings } from "../../actions/settings";

const card = "space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-6";

function Footer() {
  return (
    <div className="flex flex-wrap items-center gap-4 border-t border-line pt-5">
      <SubmitButton>Sačuvaj</SubmitButton>
      <FormStatus />
    </div>
  );
}

// Admin pages are per-request (behind the session check); skip instant-navigation validation.
export const instant = false;

export default async function AdminSettingsPage() {
  await requireUser();
  const s = await readSettings();
  const heroImage = await loadMedia(s.home.heroImageId);

  return (
    <>
      <PageTitle title="Podešavanja" description="Kontakt podaci, početna strana i obaveštenje na vrhu sajta. Svaki deo se čuva posebno." />
      <nav aria-label="Delovi podešavanja" className="mb-6 flex flex-wrap gap-2 text-sm font-semibold">
        {[
          ["#obavestenje", "Obaveštenje i upis"],
          ["#pocetna", "Početna strana"],
          ["#kontakt", "Kontakt"],
          ["#obroci", "Obroci"],
        ].map(([href, label]) => (
          <a key={href} href={href} className="rounded-full border border-line bg-white px-3 py-1.5 hover:border-leaf">
            {label}
          </a>
        ))}
      </nav>
      <div className="max-w-3xl space-y-8">
        <ActionForm action={saveSettings.bind(null, "site")} className={card}>
          <h2 id="obavestenje" className="scroll-mt-24 text-xl">Obaveštenje i upis</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Naziv vrtića" name="name" defaultValue={s.site.name} maxLength={80} required />
            <Field label="Podnaslov" name="tagline" defaultValue={s.site.tagline} maxLength={160} />
          </div>
          <Field label="Obaveštenje na vrhu sajta" name="announcement" defaultValue={s.site.announcement} maxLength={160} hint="Kratka poruka u traci iznad menija." />
          <Checkbox name="announcementActive" label="Prikaži obaveštenje" defaultChecked={s.site.announcementActive} />
          <Checkbox name="enrollmentOpen" label="Upis je otvoren" defaultChecked={s.site.enrollmentOpen} hint="Isto podešavanje kao na stranici Grupe i upis." />
          <Footer />
        </ActionForm>

        <ActionForm action={saveSettings.bind(null, "home")} className={card}>
          <h2 id="pocetna" className="scroll-mt-24 text-xl">Početna strana</h2>
          <Field label="Glavni naslov" name="heroTitle" defaultValue={s.home.heroTitle} maxLength={120} required />
          <TextArea label="Tekst ispod naslova" name="heroText" defaultValue={s.home.heroText} maxLength={400} rows={3} />
          <ImagePicker name="heroImageId" label="Glavna fotografija" initial={heroImage} hint="Velika fotografija pored naslova. Najbolje izgleda uspravna ili kvadratna." />
          <div>
            <p className="mb-2 font-semibold">Zašto Mala višnja (istaknute stavke)</p>
            <RowsEditor
              addLabel="Dodaj stavku"
              max={6}
              columns={[
                { name: "title", label: "Naslov", width: "14rem", maxLength: 60 },
                { name: "text", label: "Tekst", maxLength: 220, multiline: true },
              ]}
              initial={s.home.highlights.map((h) => ({ title: h.title, text: h.text }))}
            />
          </div>
          <Footer />
        </ActionForm>

        <ActionForm action={saveSettings.bind(null, "contact")} className={card}>
          <h2 id="kontakt" className="scroll-mt-24 text-xl">Kontakt</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Adresa" name="address" defaultValue={s.contact.address} maxLength={120} required />
            <Field label="Grad" name="city" defaultValue={s.contact.city} maxLength={80} />
          </div>
          <Field label="Kako do nas" name="addressNote" defaultValue={s.contact.addressNote} maxLength={120} hint="Na primer: kod Idea prodavnice" />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextArea label="Telefoni" name="phones" defaultValue={s.contact.phones.join("\n")} rows={3} hint="Svaki broj u novom redu." />
            <Field label="E-mail" name="email" type="email" defaultValue={s.contact.email} maxLength={120} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Radno vreme" name="hours" defaultValue={s.contact.hours} maxLength={120} />
            <Field label="Napomena uz radno vreme" name="hoursNote" defaultValue={s.contact.hoursNote} maxLength={160} />
          </div>
          <Field label="Kada se javiti vaspitačima" name="callWindow" defaultValue={s.contact.callWindow} maxLength={160} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Facebook stranica" name="facebook" type="url" defaultValue={s.contact.facebook} placeholder="https://" />
            <Field label="Instagram profil" name="instagram" type="url" defaultValue={s.contact.instagram} placeholder="https://" />
          </div>
          <Field label="Adresa za mapu" name="mapQuery" defaultValue={s.contact.mapQuery} maxLength={200} hint="Tekst po kome Google mapa pronalazi vrtić." />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="PIB" name="pib" defaultValue={s.contact.pib} maxLength={20} />
            <Field label="Matični broj" name="registryNumber" defaultValue={s.contact.registryNumber} maxLength={20} />
          </div>
          <Footer />
        </ActionForm>

        <ActionForm action={saveSettings.bind(null, "meals")} className={card}>
          <h2 id="obroci" className="scroll-mt-24 text-xl">Obroci</h2>
          <p className="text-pit-muted">Vreme obroka na stranici Ishrana. Tekst o ishrani menjate u delu Stranice.</p>
          <RowsEditor
            addLabel="Dodaj obrok"
            max={8}
            columns={[
              { name: "label", label: "Obrok", maxLength: 60 },
              { name: "time", label: "Vreme", width: "10rem", maxLength: 40 },
            ]}
            initial={s.meals.items.map((m) => ({ label: m.label, time: m.time }))}
          />
          <Footer />
        </ActionForm>
      </div>
    </>
  );
}
