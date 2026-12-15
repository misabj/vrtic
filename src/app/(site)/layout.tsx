import Link from "next/link";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { getSettings } from "@/server/content/queries";
import { siteUrl } from "@/server/env";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  const { site, contact } = settings;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ChildCare",
    name: `Privatna predškolska ustanova ${site.name}`,
    url: siteUrl(),
    telephone: contact.phones,
    email: contact.email || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.address,
      addressLocality: contact.city,
      addressCountry: "RS",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "07:00",
        closes: "18:00",
      },
    ],
  };

  return (
    <>
      <a
        href="#sadrzaj"
        className="sr-only z-50 rounded-full bg-pit px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Preskoči na sadržaj
      </a>
      {site.announcementActive && site.announcement && (
        <div className="bg-leaf-deep text-white">
          <p className="container-page py-2 text-center text-sm font-medium">
            {site.announcement}{" "}
            <Link href="/upis" className="underline underline-offset-2 hover:no-underline">
              Slobodna mesta
            </Link>
          </p>
        </div>
      )}
      <Header phone={contact.phones[0] ?? null} />
      <main id="sadrzaj" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
