import Link from "next/link";
import { cacheLife } from "next/cache";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { AdminLink } from "./admin-link";
import { FacebookIcon, InstagramIcon } from "./social-icons";
import { Logo } from "./cherry";
import { isGroup, mainNav, telHref } from "@/lib/nav";
import type { AllSettings } from "@/lib/settings-schema";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function Footer({ settings }: { settings: AllSettings }) {
  const { contact, site } = settings;
  return (
    <footer className="mt-auto bg-pit text-white/85">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <div className="inline-block rounded-2xl bg-paper px-4 py-3">
            <Logo />
          </div>
          <p className="mt-5 max-w-sm text-white/75">{site.tagline}</p>
          <ul className="mt-6 space-y-3">
            <li className="flex gap-3">
              <MapPin aria-hidden className="mt-1 size-5 shrink-0 text-cherry-soft" />
              <span>
                {contact.address}
                {contact.addressNote && <span className="block text-white/60">{contact.addressNote}</span>}
              </span>
            </li>
            {contact.phones.map((phone) => (
              <li key={phone} className="flex gap-3">
                <Phone aria-hidden className="mt-1 size-5 shrink-0 text-cherry-soft" />
                <a href={telHref(phone)} className="hover:text-white hover:underline">
                  {phone}
                </a>
              </li>
            ))}
            {contact.email && (
              <li className="flex gap-3">
                <Mail aria-hidden className="mt-1 size-5 shrink-0 text-cherry-soft" />
                <a href={`mailto:${contact.email}`} className="hover:text-white hover:underline">
                  {contact.email}
                </a>
              </li>
            )}
            <li className="flex gap-3">
              <Clock aria-hidden className="mt-1 size-5 shrink-0 text-cherry-soft" />
              <span>{contact.hours}</span>
            </li>
          </ul>
        </div>

        <nav aria-label="Mapa sajta" className="grid grid-cols-2 gap-8 lg:col-span-2 lg:grid-cols-3">
          {mainNav.filter(isGroup).map((group) => (
            <div key={group.label}>
              <h2 className="font-display text-lg text-white">{group.label}</h2>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="hover:text-white hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h2 className="font-display text-lg text-white">Još</h2>
            <ul className="mt-3 space-y-2">
              {mainNav
                .filter((i) => !isGroup(i))
                .map((link) =>
                  "href" in link ? (
                    <li key={link.href}>
                      <Link href={link.href} className="hover:text-white hover:underline">
                        {link.label}
                      </Link>
                    </li>
                  ) : null,
                )}
            </ul>
            {(contact.facebook || contact.instagram) && (
              <div className="mt-5 flex gap-3">
                {contact.facebook && (
                  <a
                    href={contact.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Mala višnja na Fejsbuku"
                    className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                  >
                    <FacebookIcon className="size-5" />
                  </a>
                )}
                {contact.instagram && (
                  <a
                    href={contact.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Mala višnja na Instagramu"
                    className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                  >
                    <InstagramIcon className="size-5" />
                  </a>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-sm text-white/55 sm:flex-row sm:justify-between">
          <p>
            © <CurrentYear /> Privatna predškolska ustanova „{site.name}“
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p>
              PIB {contact.pib}, matični broj {contact.registryNumber}
            </p>
            <AdminLink />
          </div>
        </div>
      </div>
    </footer>
  );
}
