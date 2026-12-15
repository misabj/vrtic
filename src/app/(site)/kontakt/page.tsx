import { notFound } from "next/navigation";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { PageHeader } from "@/components/site/blocks";
import { MessageForm } from "@/components/site/message-form";
import { MapEmbed } from "@/components/site/map-embed";
import { telHref } from "@/lib/nav";
import { pageMetadata } from "@/server/content/metadata";
import { getPage, getSettings } from "@/server/content/queries";

export function generateMetadata() {
  return pageMetadata("kontakt", "/kontakt");
}

export default async function Page() {
  const [page, { contact }] = await Promise.all([getPage("kontakt"), getSettings()]);
  if (!page) notFound();
  return (
    <>
      <PageHeader title={page.title} lead={page.lead} />
      <div className="container-page grid gap-12 py-14 md:py-20 lg:grid-cols-[22rem_1fr] lg:gap-16">
        <div>
          <ul className="space-y-6">
            <li className="flex gap-4">
              <MapPin aria-hidden className="mt-1 size-6 shrink-0 text-cherry" />
              <div>
                <h2 className="font-sans text-base font-semibold">Adresa</h2>
                <p>{contact.address}, {contact.city}</p>
                {contact.addressNote && <p className="text-pit-muted">{contact.addressNote}</p>}
              </div>
            </li>
            <li className="flex gap-4">
              <Phone aria-hidden className="mt-1 size-6 shrink-0 text-cherry" />
              <div>
                <h2 className="font-sans text-base font-semibold">Telefon</h2>
                {contact.phones.map((phone) => (
                  <a key={phone} href={telHref(phone)} className="block text-lg font-semibold text-leaf-deep hover:underline">
                    {phone}
                  </a>
                ))}
                {contact.callWindow && <p className="mt-1 text-sm text-pit-muted">{contact.callWindow}</p>}
              </div>
            </li>
            {contact.email && (
              <li className="flex gap-4">
                <Mail aria-hidden className="mt-1 size-6 shrink-0 text-cherry" />
                <div>
                  <h2 className="font-sans text-base font-semibold">Email</h2>
                  <a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a>
                </div>
              </li>
            )}
            <li className="flex gap-4">
              <Clock aria-hidden className="mt-1 size-6 shrink-0 text-cherry" />
              <div>
                <h2 className="font-sans text-base font-semibold">Radno vreme</h2>
                <p>{contact.hours}</p>
                {contact.hoursNote && <p className="text-sm text-pit-muted">{contact.hoursNote}</p>}
              </div>
            </li>
          </ul>
          {contact.mapQuery && (
            <div className="mt-8">
              <MapEmbed query={contact.mapQuery} />
            </div>
          )}
        </div>

        <div className="space-y-10">
          <section id="poseta" className="scroll-mt-28 rounded-[2rem] bg-blossom p-6 sm:p-8" aria-labelledby="k-poseta">
            <h2 id="k-poseta" className="text-3xl">Zakažite posetu</h2>
            <p className="mt-2 mb-6 text-pit-muted">Pokazaćemo vam prostor i upoznati vas sa vaspitačima.</p>
            <MessageForm kind="poseta" submitLabel="Pošaljite zahtev za posetu" />
          </section>
          <section id="poruka" className="scroll-mt-28 rounded-[2rem] border-2 border-line p-6 sm:p-8" aria-labelledby="k-poruka">
            <h2 id="k-poruka" className="text-3xl">Pošaljite poruku</h2>
            <p className="mt-2 mb-6 text-pit-muted">Pitanja o upisu, cenama ili programu.</p>
            <MessageForm kind="kontakt" submitLabel="Pošaljite poruku" />
          </section>
        </div>
      </div>
    </>
  );
}
